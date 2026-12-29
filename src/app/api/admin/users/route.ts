import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import { AdminUser } from "@/models/AdminUser";
import { isFunctionPaused } from "@/lib/controls";
import { recordAdminAlert } from "@/lib/monitoring";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Sign in again to continue." }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Only an admin can manage staff accounts." }, { status: 403 });

  try {
    await connectDB();
    const users = await AdminUser.find().select("name email role isActive lastLoginAt createdAt").sort({ createdAt: -1 }).lean();
    return NextResponse.json({ users: users.map((user) => ({ id: String(user._id), name: user.name, email: user.email, role: user.role, isActive: user.isActive !== false, lastLoginAt: user.lastLoginAt || null })) });
  } catch {
    return NextResponse.json({ error: "Could not load staff accounts." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Sign in again to continue." }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ error: "Only an admin can create staff accounts." }, { status: 403 });
  if (await isFunctionPaused("staff-access")) return NextResponse.json({ error: "Staff access changes are paused." }, { status: 423 });

  try {
    const body = await request.json() as { name?: unknown; email?: unknown; password?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || password.length > 200) {
      return NextResponse.json({ error: "Enter a name, valid email, and password with at least 12 characters." }, { status: 400 });
    }
    await connectDB();
    if (await AdminUser.exists({ email })) return NextResponse.json({ error: "An account already uses this email." }, { status: 409 });
    const user = await AdminUser.create({ name, email, passwordHash: await bcrypt.hash(password, 12), role: "staff", isActive: true, sessionVersion: 0 });
    await recordAdminAlert({ actorId: session.sub, actorEmail: session.email, actorRole: session.role, action: "staff_created", target: String(user._id), summary: `Staff access created for ${user.email}.`, severity: "warning" });
    return NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role, isActive: user.isActive }, message: "Staff account created." }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create the staff account." }, { status: 500 });
  }
}
