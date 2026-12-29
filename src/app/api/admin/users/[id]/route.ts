import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import { AdminUser } from "@/models/AdminUser";
import { isFunctionPaused } from "@/lib/controls";
import { recordAdminAlert } from "@/lib/monitoring";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Sign in again to continue." }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Only an admin can manage staff accounts." }, { status: 403 });
  if (await isFunctionPaused("staff-access")) return NextResponse.json({ error: "Staff access changes are paused." }, { status: 423 });

  try {
    const { id } = await context.params;
    const body = await request.json() as { isActive?: unknown };
    if (!mongoose.isValidObjectId(id) || typeof body.isActive !== "boolean") return NextResponse.json({ error: "Invalid staff account update." }, { status: 400 });
    if (id === session.sub) return NextResponse.json({ error: "You cannot stop your own admin session here." }, { status: 400 });
    await connectDB();
    const target = await AdminUser.findById(id).select("email role").lean();
    if (!target) return NextResponse.json({ error: "Account not found." }, { status: 404 });
    if (target.role === "admin" && body.isActive === false && await AdminUser.countDocuments({ role: "admin", isActive: true }) <= 1) {
      return NextResponse.json({ error: "The last active admin account cannot be suspended." }, { status: 409 });
    }
    const user = await AdminUser.findOneAndUpdate(
      { _id: id },
      { $set: { isActive: body.isActive }, $inc: { sessionVersion: 1 } },
      { new: true },
    ).select("name email role isActive").lean();
    if (!user) return NextResponse.json({ error: "Account not found." }, { status: 404 });
    await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: body.isActive ? "account_access_restored" : "account_access_stopped", target: String(user._id), summary: `Access for ${user.email} (${user.role}) was ${body.isActive ? "restored" : "stopped"}.`, severity: "critical" });
    return NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role, isActive: user.isActive }, message: body.isActive ? "Access restored. They must sign in again." : "Access stopped. Existing sessions are revoked." });
  } catch {
    return NextResponse.json({ error: "Could not update staff access." }, { status: 500 });
  }
}
