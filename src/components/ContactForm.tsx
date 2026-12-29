"use client";

import { useRef, useState } from "react";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface FormState {
  customerName: string;
  mobileNumber: string;
  email: string;
  tvBrand: string;
  tvModel: string;
  problemDescription: string;
  website: string; // honeypot
}

const INITIAL_STATE: FormState = {
  customerName: "",
  mobileNumber: "",
  email: "",
  tvBrand: "",
  tvModel: "",
  problemDescription: "",
  website: "",
};

export function ContactForm({ defaultProblem = "" }: { defaultProblem?: string }) {
  const [form, setForm] = useState<FormState>({
    ...INITIAL_STATE,
    problemDescription: defaultProblem,
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const submitLock = useRef(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    setSubmitting(true);
    setSuccess(null);
    setError(null);
    setFieldErrors({});

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Please check your details and try again.");
        if (data.details) setFieldErrors(data.details);
        return;
      }

      setSuccess(
        data.message ||
          "Thank you! Your repair inquiry has been submitted. We will contact you shortly."
      );
      setForm(INITIAL_STATE);
    } catch {
      setError("Network error. Please try again or call us directly.");
    } finally {
      setSubmitting(false);
      submitLock.current = false;
    }
  }

  function updateField(name: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Honeypot field hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => updateField("website", e.target.value)}
        />
      </div>

      {success && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <p>{success}</p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="h-5 w-5 text-brand-red shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="customerName"
            className="block text-sm font-medium text-brand-black mb-1.5"
          >
            Customer Name <span className="text-brand-red">*</span>
          </label>
          <input
            id="customerName"
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.customerName)}
            aria-describedby={fieldErrors.customerName ? "customerName-error" : undefined}
            placeholder="Your full name"
            value={form.customerName}
            onChange={(e) => updateField("customerName", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-brand-black placeholder:text-neutral-400 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/20"
          />
          {fieldErrors.customerName?.[0] && (
            <p id="customerName-error" className="mt-1 text-xs text-brand-red">{fieldErrors.customerName[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="mobileNumber"
            className="block text-sm font-medium text-brand-black mb-1.5"
          >
            Mobile Number <span className="text-brand-red">*</span>
          </label>
          <input
            id="mobileNumber"
            type="tel"
            required
            aria-invalid={Boolean(fieldErrors.mobileNumber)}
            aria-describedby={fieldErrors.mobileNumber ? "mobileNumber-error" : undefined}
            placeholder="e.g. 9876543210"
            value={form.mobileNumber}
            onChange={(e) => updateField("mobileNumber", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-brand-black placeholder:text-neutral-400 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/20"
          />
          {fieldErrors.mobileNumber?.[0] && (
            <p id="mobileNumber-error" className="mt-1 text-xs text-brand-red">{fieldErrors.mobileNumber[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-brand-black mb-1.5"
        >
          Email Address <span className="text-neutral-400 font-normal">(Optional)</span>
        </label>
        <input
          id="email"
          type="email"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "email-error" : undefined}
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-brand-black placeholder:text-neutral-400 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/20"
        />
        {fieldErrors.email?.[0] && (
          <p id="email-error" className="mt-1 text-xs text-brand-red">{fieldErrors.email[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="tvBrand"
            className="block text-sm font-medium text-brand-black mb-1.5"
          >
            TV / Monitor Brand <span className="text-brand-red">*</span>
          </label>
          <input
            id="tvBrand"
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.tvBrand)}
            aria-describedby={fieldErrors.tvBrand ? "tvBrand-error" : undefined}
            placeholder="e.g. Samsung, LG, Sony, Mi"
            value={form.tvBrand}
            onChange={(e) => updateField("tvBrand", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-brand-black placeholder:text-neutral-400 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/20"
          />
          {fieldErrors.tvBrand?.[0] && (
            <p id="tvBrand-error" className="mt-1 text-xs text-brand-red">{fieldErrors.tvBrand[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="tvModel"
            className="block text-sm font-medium text-brand-black mb-1.5"
          >
            TV Model <span className="text-neutral-400 font-normal">(Optional)</span>
          </label>
          <input
            id="tvModel"
            type="text"
            placeholder="e.g. UA43T5450"
            value={form.tvModel}
            onChange={(e) => updateField("tvModel", e.target.value)}
            className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-brand-black placeholder:text-neutral-400 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/20"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="problemDescription"
          className="block text-sm font-medium text-brand-black mb-1.5"
        >
          Problem Description <span className="text-brand-red">*</span>
        </label>
        <textarea
          id="problemDescription"
          rows={4}
          required
          aria-invalid={Boolean(fieldErrors.problemDescription)}
          aria-describedby={fieldErrors.problemDescription ? "problemDescription-error" : undefined}
          placeholder="Describe the issue (e.g. no display, sound working, vertical lines, TV not turning on...)"
          value={form.problemDescription}
          onChange={(e) => updateField("problemDescription", e.target.value)}
          className="w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-brand-black placeholder:text-neutral-400 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/20 resize-y"
        />
        {fieldErrors.problemDescription?.[0] && (
          <p id="problemDescription-error" className="mt-1 text-xs text-brand-red">{fieldErrors.problemDescription[0]}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        aria-busy={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-brand-red px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-black"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Sending Inquiry...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            <span>Send Inquiry</span>
          </>
        )}
      </button>
    </form>
  );
}
