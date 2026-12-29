import crypto from "crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { SiteSettings } from "@/models/SiteSettings";

const STATE_COOKIE = "be_google_oauth_state";

function callbackUrl() {
  return process.env.GOOGLE_CALLBACK_URL || `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/admin/auth/google/callback`;
}

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || !process.env.GOOGLE_CLIENT_SECRET) {
    return NextResponse.json({ error: "Google sign-in is not configured by the site administrator." }, { status: 503 });
  }

  try {
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "main" }).select("googleAuthEnabled").lean();
    if (!settings?.googleAuthEnabled) {
      return NextResponse.json({ error: "Google sign-in is currently disabled." }, { status: 403 });
    }

    const state = crypto.randomBytes(32).toString("base64url");
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", callbackUrl());
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");
    url.searchParams.set("state", state);
    url.searchParams.set("prompt", "select_account");

    const response = NextResponse.redirect(url);
    response.cookies.set(STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/admin/auth/google/callback",
      maxAge: 300,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Google sign-in could not start. Try again." }, { status: 503 });
  }
}
