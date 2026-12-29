import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { SiteSettings } from "@/models/SiteSettings";

export async function GET() {
  try {
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "main" }).select("googleAuthEnabled").lean();
    const configured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
    return NextResponse.json({ enabled: Boolean(settings?.googleAuthEnabled && configured), configured });
  } catch {
    return NextResponse.json({ enabled: false, configured: false });
  }
}
