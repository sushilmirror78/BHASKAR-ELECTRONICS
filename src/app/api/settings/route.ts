import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import { getPublicSettings } from "@/lib/data";
import { settingsSchema } from "@/lib/validation";
import { SiteSettings } from "@/models/SiteSettings";
import { deleteCached, PUBLIC_SETTINGS_CACHE_KEY } from "@/lib/redis-cache";
import { isFunctionPaused } from "@/lib/controls";
import { recordAdminAlert } from "@/lib/monitoring";

export async function GET() {
  const settings = await getPublicSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (await isFunctionPaused("website-settings")) return NextResponse.json({ error: "Website setting changes are paused by an administrator." }, { status: 423 });

  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid settings data.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    if (parsed.data.googleAuthEnabled && (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET)) {
      return NextResponse.json({ error: "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the server environment before enabling Google sign-in." }, { status: 400 });
    }

    await connectDB();
    if (session.role !== "admin") {
      const existing = await SiteSettings.findOne({ key: "main" }).select("googleAuthEnabled").lean();
      if (Boolean(existing?.googleAuthEnabled) !== parsed.data.googleAuthEnabled) {
        return NextResponse.json({ error: "Only an admin can change Google sign-in." }, { status: 403 });
      }
    }
    const updated = await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: { ...parsed.data, key: "main" } },
      { new: true, upsert: true }
    ).lean();
    await deleteCached(PUBLIC_SETTINGS_CACHE_KEY);
    await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: "website_settings_updated", target: "main", summary: `Public website settings were changed by ${session.role}.`, severity: "info" });

    return NextResponse.json({ settings: updated, message: "Settings updated." });
  } catch (err) {
    console.error("PUT /api/settings error:", err);
    return NextResponse.json(
      { error: "Failed to update settings." },
      { status: 500 }
    );
  }
}
