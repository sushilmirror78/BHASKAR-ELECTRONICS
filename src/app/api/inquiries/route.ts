import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession, hashIp } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { inquirySchema } from "@/lib/validation";
import { INQUIRY_STATUSES } from "@/lib/constants";
import { Inquiry } from "@/models/Inquiry";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();
    const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit")) || 100));

    const filter: Record<string, unknown> = {};
    if (status && (INQUIRY_STATUSES as readonly string[]).includes(status)) {
      filter.status = status;
    }
    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { customerName: { $regex: escaped, $options: "i" } },
        { mobileNumber: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { tvBrand: { $regex: escaped, $options: "i" } },
        { tvModel: { $regex: escaped, $options: "i" } },
        { problemDescription: { $regex: escaped, $options: "i" } },
      ];
    }

    const docs = await Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const inquiries = docs.map((d) => ({
      id: String(d._id),
      customerName: d.customerName,
      mobileNumber: d.mobileNumber,
      email: d.email || "",
      tvBrand: d.tvBrand,
      tvModel: d.tvModel || "",
      problemDescription: d.problemDescription,
      status: d.status,
      adminNotes: d.adminNotes || "",
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));

    return NextResponse.json({ inquiries });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to load inquiries." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`inquiry:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${Math.ceil(limit.retryAfterSec / 60)} minute(s) before trying again.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your details and try again.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Honeypot check: silently accept spam bots without writing to DB
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json(
        { message: "Thank you. Your inquiry has been received." },
        { status: 201 }
      );
    }

    await connectDB();
    const inquiry = await Inquiry.create({
      customerName: parsed.data.customerName,
      mobileNumber: parsed.data.mobileNumber,
      email: parsed.data.email || "",
      tvBrand: parsed.data.tvBrand,
      tvModel: parsed.data.tvModel || "",
      problemDescription: parsed.data.problemDescription,
      status: "New",
      ipHash: hashIp(ip),
    });

    return NextResponse.json(
      {
        id: String(inquiry._id),
        message:
          "Thank you! Your repair inquiry has been submitted. BHASKAR ELECTRONICS will contact you shortly.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Unable to submit inquiry right now. Please call or WhatsApp us directly." },
      { status: 500 }
    );
  }
}
