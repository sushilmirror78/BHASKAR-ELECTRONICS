import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { createSessionToken, setSessionCookie, hashIp } from "@/lib/auth";
import { AdminUser } from "@/models/AdminUser";
import { SiteSettings } from "@/models/SiteSettings";
import { getClientIp } from "@/lib/rate-limit";
import { isIpBlocked } from "@/lib/controls";
import { recordAdminAlert } from "@/lib/monitoring";

const STATE_COOKIE = "be_google_oauth_state";

function callbackUrl() {
  return process.env.GOOGLE_CALLBACK_URL || `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/admin/auth/google/callback`;
}

function loginError(request: NextRequest, reason: string) {
  const url = new URL("/bhaskarelectronicsCNTRL/login", request.url);
  url.searchParams.set("error", reason);
  const response = NextResponse.redirect(url);
  response.cookies.set(STATE_COOKIE, "", { path: "/api/admin/auth/google/callback", maxAge: 0 });
  return response;
}

export async function GET(request: NextRequest) {
  const ip = getClientIp(request);
  if (await isIpBlocked(hashIp(ip))) return loginError(request, "google_unavailable");
  const state = request.nextUrl.searchParams.get("state");
  const storedState = request.cookies.get(STATE_COOKIE)?.value;
  const code = request.nextUrl.searchParams.get("code");
  const stateBuffer = Buffer.from(state || "");
  const storedStateBuffer = Buffer.from(storedState || "");
  if (!state || !storedState || stateBuffer.length !== storedStateBuffer.length || !crypto.timingSafeEqual(stateBuffer, storedStateBuffer)) {
    return loginError(request, "google_state");
  }
  if (!code) return loginError(request, "google_cancelled");

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return loginError(request, "google_config");

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl(),
        grant_type: "authorization_code",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!tokenResponse.ok) return loginError(request, "google_exchange");
    const tokens = await tokenResponse.json() as { id_token?: string };
    if (!tokens.id_token) return loginError(request, "google_token");

    const verifyResponse = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokens.id_token)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!verifyResponse.ok) return loginError(request, "google_verify");
    const claims = await verifyResponse.json() as { aud?: string; iss?: string; exp?: string; email?: string; email_verified?: string; name?: string };
    const expiresAt = Number(claims.exp || 0);
    if (claims.aud !== clientId || !["accounts.google.com", "https://accounts.google.com"].includes(claims.iss || "") || expiresAt <= Math.floor(Date.now() / 1000) || claims.email_verified !== "true" || !claims.email) {
      return loginError(request, "google_verify");
    }

    await connectDB();
    const settings = await SiteSettings.findOne({ key: "main" }).select("googleAuthEnabled").lean();
    if (!settings?.googleAuthEnabled) return loginError(request, "google_disabled");
    const user = await AdminUser.findOne({ email: claims.email.toLowerCase(), isActive: true });
    if (!user) return loginError(request, "google_not_allowed");

    user.lastLoginAt = new Date();
    await user.save();
    await recordAdminAlert({ actorId: String(user._id), actorEmail: user.email, actorRole: user.role, action: "signed_in_with_google", target: "admin-login", summary: `${user.role} signed in with Google.`, severity: "info", ipHash: hashIp(ip) });

    const token = createSessionToken({
      id: String(user._id),
      email: user.email,
      name: user.name || claims.name || user.email,
      role: user.role,
      sessionVersion: user.sessionVersion,
    });
    const response = NextResponse.redirect(new URL("/bhaskarelectronicsCNTRL", request.url));
    response.cookies.set(STATE_COOKIE, "", { path: "/api/admin/auth/google/callback", maxAge: 0 });
    setSessionCookie(response, token);
    return response;
  } catch {
    return loginError(request, "google_unavailable");
  }
}
