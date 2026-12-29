import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { MANAGED_FUNCTIONS, type ManagedFunction } from "@/lib/controls";
import { SiteSettings } from "@/models/SiteSettings";
import { AdminAlert } from "@/models/AdminAlert";
import { recordAdminAlert } from "@/lib/monitoring";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Sign in again to continue." }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Only an admin can view security monitoring." }, { status: 403 });
  try {
    await connectDB();
    const [settings, alerts] = await Promise.all([
      SiteSettings.findOne({ key: "main" }).select("pausedFunctions blockedIpHashes").lean(),
      AdminAlert.find().sort({ createdAt: -1 }).limit(100).lean(),
    ]);
    return NextResponse.json({
      functions: Object.entries(MANAGED_FUNCTIONS).map(([key, label]) => ({ key, label, paused: settings?.pausedFunctions?.includes(key) || false })),
      blockedIpHashes: settings?.blockedIpHashes || [],
      alerts: alerts.map((alert) => ({ id: String(alert._id), actorEmail: alert.actorEmail, actorRole: alert.actorRole, action: alert.action, target: alert.target, summary: alert.summary, severity: alert.severity, ipHash: alert.ipHash, resolvedAt: alert.resolvedAt, createdAt: alert.createdAt })),
    });
  } catch {
    return NextResponse.json({ error: "Security monitoring is unavailable." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Sign in again to continue." }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Only an admin can pause or resume a function." }, { status: 403 });
  try {
    const body = await request.json() as { functionKey?: unknown; paused?: unknown };
    if (typeof body.functionKey !== "string" || !(body.functionKey in MANAGED_FUNCTIONS) || typeof body.paused !== "boolean") {
      return NextResponse.json({ error: "Choose a valid function and state." }, { status: 400 });
    }
    await connectDB();
    const functionKey = body.functionKey as ManagedFunction;
    const settings = await SiteSettings.findOne({ key: "main" });
    if (!settings) return NextResponse.json({ error: "Site settings have not been initialized." }, { status: 503 });
    const pausedFunctions = new Set(settings.pausedFunctions || []);
    if (body.paused) pausedFunctions.add(functionKey);
    else pausedFunctions.delete(functionKey);
    settings.pausedFunctions = [...pausedFunctions];
    await settings.save();
    const label = MANAGED_FUNCTIONS[functionKey];
    await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: body.paused ? "function_paused" : "function_resumed", target: functionKey, summary: `${label} ${body.paused ? "paused" : "resumed"} by admin.`, severity: "warning" });
    return NextResponse.json({ functionKey, paused: body.paused });
  } catch {
    return NextResponse.json({ error: "Could not update the function control." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Sign in again to continue." }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Only an admin can review alerts." }, { status: 403 });
  try {
    const body = await request.json() as { alertId?: unknown; ipHash?: unknown; blocked?: unknown };
    if (typeof body.ipHash === "string" && typeof body.blocked === "boolean") {
      if (!/^[a-f0-9]{24}$/.test(body.ipHash)) return NextResponse.json({ error: "Invalid private network identifier." }, { status: 400 });
      await connectDB();
      const settings = await SiteSettings.findOne({ key: "main" });
      if (!settings) return NextResponse.json({ error: "Site settings have not been initialized." }, { status: 503 });
      const blocked = new Set(settings.blockedIpHashes || []);
      if (body.blocked) blocked.add(body.ipHash);
      else blocked.delete(body.ipHash);
      settings.blockedIpHashes = [...blocked];
      await settings.save();
      await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: body.blocked ? "network_blocked" : "network_unblocked", target: "network", summary: `A hashed network identifier was ${body.blocked ? "blocked" : "unblocked"} by admin.`, severity: "critical", ipHash: body.ipHash });
      return NextResponse.json({ ipHash: body.ipHash, blocked: body.blocked });
    }
    if (typeof body.alertId !== "string") return NextResponse.json({ error: "Choose an alert to review." }, { status: 400 });
    await connectDB();
    const alert = await AdminAlert.findByIdAndUpdate(body.alertId, { $set: { resolvedAt: new Date() } }, { new: true }).lean();
    if (!alert) return NextResponse.json({ error: "Alert not found." }, { status: 404 });
    return NextResponse.json({ message: "Alert marked as reviewed." });
  } catch {
    return NextResponse.json({ error: "Could not review this alert." }, { status: 500 });
  }
}
