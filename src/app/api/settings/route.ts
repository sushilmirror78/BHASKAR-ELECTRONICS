import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import { getPublicSettings } from "@/lib/data";
import { settingsSchema } from "@/lib/validation";
import { SiteSettings } from "@/models/SiteSettings";

export async function GET() {
  const settings = await getPublicSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid settings data.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: { ...parsed.data, key: "main" } },
      { new: true, upsert: true }
    ).lean();

    return NextResponse.json({ settings: updated, message: "Settings updated." });
  } catch (err) {
    console.error("PUT /api/settings error:", err);
    return NextResponse.json(
      { error: "Failed to update settings." },
      { status: 500 }
    );
  }
}
