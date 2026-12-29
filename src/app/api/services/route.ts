import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import { serviceSchema, slugify } from "@/lib/validation";
import { Service } from "@/models/Service";
import { deleteCached, PUBLIC_SERVICES_CACHE_KEY } from "@/lib/redis-cache";
import { isFunctionPaused } from "@/lib/controls";
import { recordAdminAlert } from "@/lib/monitoring";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("all") === "true";

    if (includeInactive) {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const filter = includeInactive ? {} : { isActive: true };
    const docs = await Service.find(filter).sort({ order: 1, createdAt: 1 }).lean();

    const services = docs.map((d) => ({
      id: String(d._id),
      slug: d.slug,
      title: d.title,
      shortDescription: d.shortDescription,
      detailedDescription: d.detailedDescription,
      icon: d.icon,
      imageUrl: d.imageUrl,
      commonProblems: d.commonProblems || [],
      order: d.order ?? 10,
      isActive: Boolean(d.isActive),
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));

    return NextResponse.json({ services });
  } catch (err) {
    console.error("GET /api/services error:", err);
    return NextResponse.json(
      { error: "Failed to fetch services." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (await isFunctionPaused("service-edits")) return NextResponse.json({ error: "Service edits are paused by an administrator." }, { status: 423 });

  try {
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
    const existing = await Service.findOne({ slug: parsed.data.slug });
    if (existing) {
      return NextResponse.json(
        { error: "A service with this slug already exists." },
        { status: 409 }
      );
    }

    const created = await Service.create(parsed.data);
    await deleteCached(PUBLIC_SERVICES_CACHE_KEY);
    await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: "service_created", target: String(created._id), summary: `Service “${created.title}” created by ${session.role}.`, severity: "info" });
    return NextResponse.json(
      {
        service: {
          id: String(created._id),
          slug: created.slug,
          title: created.title,
          shortDescription: created.shortDescription,
          detailedDescription: created.detailedDescription,
          icon: created.icon,
          imageUrl: created.imageUrl,
          commonProblems: created.commonProblems,
          order: created.order,
          isActive: created.isActive,
        },
        message: "Service created successfully.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/services error:", err);
    return NextResponse.json(
      { error: "Failed to create service." },
      { status: 500 }
    );
  }
}
