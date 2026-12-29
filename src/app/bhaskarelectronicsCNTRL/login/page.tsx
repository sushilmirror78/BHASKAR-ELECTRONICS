"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const submitLock = useRef(false);

  useEffect(() => {
    fetch("/api/admin/auth/google/status")
      .then((response) => response.json())
      .then((data) => setGoogleEnabled(Boolean(data.enabled)))
      .catch(() => setGoogleEnabled(false));
    const params = new URLSearchParams(window.location.search);
    const reason = params.get("error");
    if (params.get("reason") === "session-expired") setError("Your admin session expired. Sign in again; this tab keeps your unsaved website settings draft for up to 12 hours.");
    const messages: Record<string, string> = {
      google_state: "Google sign-in expired. Please try again.",
      google_cancelled: "Google sign-in was cancelled.",
      google_not_allowed: "This Google account does not have active admin or staff access.",
      google_config: "Google sign-in is not configured. Contact the site administrator.",
      google_disabled: "Google sign-in was disabled. Use password sign-in or contact the administrator.",
      google_exchange: "Google could not complete sign-in. Please try again.",
      google_verify: "Google identity verification failed. Please try again.",
      google_token: "Google did not provide a sign-in token. Please try again.",
      google_unavailable: "Google sign-in is temporarily unavailable.",
    };
    if (reason && messages[reason]) setError(messages[reason]);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      router.push("/bhaskarelectronicsCNTRL");
      router.refresh();
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
      submitLock.current = false;
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-brand-black px-4 py-10 sm:py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="admin" tone="on-dark" />
          <h1 className="mt-6 font-display text-2xl font-bold text-white">Admin Dashboard Sign In</h1>
          <p className="mt-1.5 text-sm text-brand-silver">Authorized administrators only.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-white/10 bg-brand-charcoal p-5 shadow-dark-card sm:p-7">
          {error && <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-brand-red/40 bg-brand-red/10 p-3 text-sm text-red-200"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" /><span>{error}</span></div>}
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-white">Email Address</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@bhaskarelectronics.in" className="w-full rounded-lg border border-white/15 bg-brand-black px-4 py-3 text-base text-white placeholder:text-neutral-500 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/25 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-white">Password</label>
            <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-lg border border-white/15 bg-brand-black px-4 py-3 text-base text-white placeholder:text-neutral-500 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/25 sm:text-sm" />
          </div>
          <button type="submit" disabled={loading} aria-busy={loading} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-red px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-red-hover disabled:cursor-wait disabled:opacity-60">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /><span>Signing in…</span></> : <><Lock className="h-4 w-4" /><span>Sign In</span></>}
          </button>
        </form>
        {googleEnabled && <div className="space-y-4 rounded-2xl border border-white/10 bg-brand-charcoal p-5 sm:p-7">
          <div className="flex items-center gap-3"><span className="h-px flex-1 bg-white/15" /><span className="text-xs font-medium uppercase tracking-wider text-brand-silver">or</span><span className="h-px flex-1 bg-white/15" /></div>
          <a href="/api/admin/auth/google/start" className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-lg border border-white/15 bg-white px-5 text-sm font-semibold text-neutral-900 transition-colors hover:bg-neutral-100">
            <span aria-hidden="true" className="font-display text-lg font-bold text-[#4285F4]">G</span> Continue with Google
          </a>
          <p className="text-center text-xs leading-relaxed text-brand-silver">Only Google accounts already added as active admin or staff users can sign in.</p>
        </div>}
        <div className="text-center"><Link href="/" className="inline-flex min-h-10 items-center gap-1.5 text-sm text-brand-silver transition-colors hover:text-white"><ArrowLeft className="h-4 w-4" /><span>Back to Website</span></Link></div>
      </div>
    </main>
  );
}
