import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession, hashIp } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { inquirySchema } from "@/lib/validation";
import { INQUIRY_STATUSES } from "@/lib/constants";
import { Inquiry } from "@/models/Inquiry";
import { isFunctionPaused, isIpBlocked } from "@/lib/controls";
import { recordAdminAlert } from "@/lib/monitoring";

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
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 50));
    const page = Math.max(1, Number(searchParams.get("page")) || 1);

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

    const [docs, total] = await Promise.all([Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(), Inquiry.countDocuments(filter)]);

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

    return NextResponse.json({
      inquiries,
      pagination: { page, limit, total, hasMore: page * limit < total },
    });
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
  const ipHash = hashIp(ip);
  if (await isIpBlocked(ipHash)) {
    return NextResponse.json({ error: "Online requests from this network are currently restricted. Please contact the workshop by phone." }, { status: 403 });
  }
  if (await isFunctionPaused("inquiry-intake")) {
    return NextResponse.json({ error: "Online repair requests are temporarily paused. Please call or WhatsApp us for assistance." }, { status: 503 });
  }
  const limit = await checkRateLimit(`inquiry:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    await recordAdminAlert({ actorRole: "system", action: "inquiry_rate_limited", target: "inquiry-intake", summary: "Repeated public repair form submissions were rate limited.", severity: "critical", ipHash, dedupeKey: `inquiry-rate:${ipHash}` });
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
      ipHash,
    });
    await recordAdminAlert({ actorRole: "public", action: "inquiry_submitted", target: "inquiry-intake", summary: "A new repair inquiry was submitted through the public form.", severity: "info", ipHash });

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
