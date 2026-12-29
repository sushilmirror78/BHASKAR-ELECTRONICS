import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import { serviceSchema, slugify } from "@/lib/validation";
import { Service } from "@/models/Service";
import { deleteCached, PUBLIC_SERVICES_CACHE_KEY } from "@/lib/redis-cache";
import { isFunctionPaused } from "@/lib/controls";
import { recordAdminAlert } from "@/lib/monitoring";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();
    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
    const doc = await Service.findOne(query).lean();
    if (!doc) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    return NextResponse.json({
      service: {
        id: String(doc._id),
        slug: doc.slug,
        title: doc.title,
        shortDescription: doc.shortDescription,
        detailedDescription: doc.detailedDescription,
        icon: doc.icon,
        imageUrl: doc.imageUrl,
        commonProblems: doc.commonProblems || [],
        order: doc.order ?? 10,
        isActive: Boolean(doc.isActive),
      },
    });
  } catch (err) {
    console.error("GET /api/services/[id] error:", err);
    return NextResponse.json({ error: "Failed to load service." }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (await isFunctionPaused("service-edits")) return NextResponse.json({ error: "Service edits are paused by an administrator." }, { status: 423 });

  try {
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid service ID." }, { status: 400 });
    }

    const raw = await request.json();
    const normalized = {
      ...raw,
      slug: raw.slug ? slugify(String(raw.slug)) : slugify(String(raw.title || "")),
    };
    const parsed = serviceSchema.safeParse(normalized);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid service details.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();
    const duplicate = await Service.findOne({
      slug: parsed.data.slug,
      _id: { $ne: id },
    });
    if (duplicate) {
      return NextResponse.json(
        { error: "Another service already uses this slug." },
        { status: 409 }
      );
    }

    const updated = await Service.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true }
    ).lean();
    await deleteCached(PUBLIC_SERVICES_CACHE_KEY);

    if (!updated) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: "service_updated", target: id, summary: `Service “${updated.title}” updated by ${session.role}.`, severity: "info" });

    return NextResponse.json({
      service: {
        id: String(updated._id),
        slug: updated.slug,
        title: updated.title,
        shortDescription: updated.shortDescription,
        detailedDescription: updated.detailedDescription,
        icon: updated.icon,
        imageUrl: updated.imageUrl,
        commonProblems: updated.commonProblems || [],
        order: updated.order ?? 10,
        isActive: Boolean(updated.isActive),
      },
      message: "Service updated successfully.",
    });
  } catch (err) {
    console.error("PUT /api/services/[id] error:", err);
    return NextResponse.json({ error: "Failed to update service." }, { status: 500 });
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
  if (await isFunctionPaused("service-edits")) return NextResponse.json({ error: "Service edits are paused by an administrator." }, { status: 423 });

  try {
    const { id } = await context.params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid service ID." }, { status: 400 });
    }

    await connectDB();
    const deleted = await Service.findByIdAndDelete(id);
    await deleteCached(PUBLIC_SERVICES_CACHE_KEY);
    if (!deleted) {
      return NextResponse.json({ error: "Service not found." }, { status: 404 });
    }
    await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: "service_deleted", target: id, summary: `A service was deleted by ${session.role}.`, severity: "warning" });

    return NextResponse.json({ message: "Service deleted successfully." });
  } catch (err) {
    console.error("DELETE /api/services/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete service." }, { status: 500 });
  }
}
