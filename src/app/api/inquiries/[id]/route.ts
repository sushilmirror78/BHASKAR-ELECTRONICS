import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import { inquiryUpdateSchema } from "@/lib/validation";
import { Inquiry } from "@/models/Inquiry";
import { isFunctionPaused } from "@/lib/controls";
import { recordAdminAlert } from "@/lib/monitoring";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
    }

    await connectDB();
    const doc = await Inquiry.findById(id).lean();
    if (!doc) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({
      inquiry: {
        id: String(doc._id),
        customerName: doc.customerName,
        mobileNumber: doc.mobileNumber,
        email: doc.email || "",
        tvBrand: doc.tvBrand,
        tvModel: doc.tvModel || "",
        problemDescription: doc.problemDescription,
        status: doc.status,
        adminNotes: doc.adminNotes || "",
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
      },
    });
  } catch (err) {
    console.error("GET /api/inquiries/[id] error:", err);
    return NextResponse.json({ error: "Failed to load inquiry." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (await isFunctionPaused("inquiry-management")) return NextResponse.json({ error: "Inquiry updates are paused by an administrator." }, { status: 423 });

  try {
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
    }

    const body = await request.json();
    const parsed = inquiryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update fields.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await Inquiry.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }
    await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: "inquiry_updated", target: id, summary: `Inquiry status or notes updated by ${session.role}.`, severity: "info" });

    return NextResponse.json({
      inquiry: {
        id: String(updated._id),
        customerName: updated.customerName,
        mobileNumber: updated.mobileNumber,
        email: updated.email || "",
        tvBrand: updated.tvBrand,
        tvModel: updated.tvModel || "",
        problemDescription: updated.problemDescription,
        status: updated.status,
        adminNotes: updated.adminNotes || "",
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      },
      message: "Inquiry updated.",
    });
  } catch (err) {
    console.error("PATCH /api/inquiries/[id] error:", err);
    return NextResponse.json({ error: "Failed to update inquiry." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (await isFunctionPaused("inquiry-management")) return NextResponse.json({ error: "Inquiry updates are paused by an administrator." }, { status: 423 });

  try {
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
    }

    await connectDB();
    const deleted = await Inquiry.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }
    await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: "inquiry_deleted", target: id, summary: `A repair inquiry was deleted by ${session.role}.`, severity: "warning" });

    return NextResponse.json({ message: "Inquiry deleted." });
  } catch (err) {
    console.error("DELETE /api/inquiries/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete inquiry." }, { status: 500 });
  }
}
