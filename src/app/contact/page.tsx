import type { Metadata } from "next";
import { Phone, Mail, MapPin, MessageCircle, User, ExternalLink } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";
import { getPublicSettings } from "@/lib/data";
import {
  buildTelUrl,
  buildWhatsAppUrl,
  buildMapsSearchUrl,
  buildMapsEmbedUrl,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact BHASKAR ELECTRONICS in Kanker, Chhattisgarh for LED/LCD TV repair, motherboard servicing, display replacement, and panel bonding. Call 8120914422 or 7024489915.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [settings, query] = await Promise.all([
    getPublicSettings(),
    searchParams,
  ]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappMessage
  );
  const mapsSearchUrl = buildMapsSearchUrl(settings.mapsQuery);
  const mapsEmbedUrl = buildMapsEmbedUrl(settings.mapsQuery);
  const defaultProblem = query.service
    ? `Inquiry regarding ${query.service}: `
    : "";

  return (
    <PublicShell>
      {/* Header */}
      <section className="bg-brand-black text-white py-16 sm:py-20">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-red">
              Contact Us
            </span>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight">
              Get in Touch for TV Repair Assistance
            </h1>
            <p className="mt-4 text-base sm:text-lg text-brand-silver leading-relaxed">
              Call us directly, message us on WhatsApp, or submit your television details
              using the inquiry form below.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-brand-light py-14 sm:py-20">
        <div className="container-site grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-card space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-brand-black">
                  {settings.businessName}
                </h2>
                <p className="mt-1 text-sm text-neutral-500">{settings.category}</p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-light text-brand-red">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                      Owner
                    </p>
                    <p className="mt-0.5 font-medium text-brand-black">
                      {settings.ownerName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-light text-brand-red">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                      Phone Numbers
                    </p>
                    <div className="mt-0.5 flex flex-col gap-1">
                      <a
                        href={buildTelUrl(settings.primaryPhone)}
                        className="font-semibold text-brand-black hover:text-brand-red transition-colors"
                      >
                        +91 {settings.primaryPhone}
                      </a>
                      {settings.secondaryPhone && (
                        <a
                          href={buildTelUrl(settings.secondaryPhone)}
                          className="font-semibold text-brand-black hover:text-brand-red transition-colors"
                        >
                          +91 {settings.secondaryPhone}
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-light text-brand-red">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                      Email
                    </p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-0.5 block font-medium text-brand-black hover:text-brand-red break-all transition-colors"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-light text-brand-red">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-neutral-500 font-semibold">
                      Address
                    </p>
                    <p className="mt-0.5 leading-relaxed text-neutral-700">
                      {settings.address}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-100">
                <a
                  href={buildTelUrl(settings.primaryPhone)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-black px-4 py-3 text-sm font-semibold text-white hover:bg-brand-charcoal transition-colors"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#15803D] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </div>

            {/* Map Search Card */}
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card">
              <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-neutral-100">
                <div>
                  <h3 className="font-display text-sm font-bold text-brand-black">
                    Find Us in Kanker
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Area search map (no exact pin coordinates assumed)
                  </p>
                </div>
                <a
                  href={mapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-red hover:underline shrink-0"
                >
                  <span>Open Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="aspect-[16/10] w-full bg-brand-light">
                <iframe
                  title="BHASKAR ELECTRONICS Kanker Location Search"
                  src={mapsEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 lg:p-10 shadow-card">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-red">
                Repair Inquiry Form
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-brand-black">
                Tell Us About Your TV Problem
              </h2>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed mb-7">
                Submit your details below. Your inquiry is saved securely in our system so{" "}
                {settings.ownerName} and the team can follow up with you.
              </p>

              <ContactForm defaultProblem={defaultProblem} />
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
