import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { createSessionToken, setSessionCookie, hashIp } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";
import { AdminUser } from "@/models/AdminUser";
import { recordAdminAlert } from "@/lib/monitoring";
import { isIpBlocked } from "@/lib/controls";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (await isIpBlocked(hashIp(ip))) {
    return NextResponse.json({ error: "Sign-in from this network is restricted. Contact an administrator." }, { status: 403 });
  }
  const rate = await checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
      await recordAdminAlert({ actorRole: "system", action: "login_rate_limited", target: "admin-login", summary: "Repeated admin login attempts were rate limited.", severity: "critical", ipHash: hashIp(ip), dedupeKey: `login-rate:${hashIp(ip)}` });
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    await connectDB();
    const email = parsed.data.email.toLowerCase();
    const user = await AdminUser.findOne({ email });
    if (!user || user.isActive === false) {
      await recordAdminAlert({ actorEmail: email, actorRole: "system", action: "login_failed", target: "admin-login", summary: "A failed admin sign-in attempt was recorded.", severity: "warning", ipHash: hashIp(ip), dedupeKey: `login-failed:${hashIp(ip)}:${email}` });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      await recordAdminAlert({ actorEmail: email, actorRole: "system", action: "login_failed", target: "admin-login", summary: "A failed admin sign-in attempt was recorded.", severity: "warning", ipHash: hashIp(ip), dedupeKey: `login-failed:${hashIp(ip)}:${email}` });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    user.lastLoginAt = new Date();
    await user.save();
    await recordAdminAlert({ actorId: String(user._id), actorEmail: user.email, actorRole: user.role, action: "signed_in", target: "admin-login", summary: `${user.role} signed in successfully.`, severity: "info", ipHash: hashIp(ip) });

    const token = createSessionToken({
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      sessionVersion: user.sessionVersion,
    });

    const response = NextResponse.json({
      user: {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error("POST /api/admin/login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
