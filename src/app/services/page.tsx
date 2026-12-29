import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { MessageCircle, ArrowRight, CheckCircle2, Phone } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ServiceIcon } from "@/components/ServiceIcon";
import { MotionReveal } from "@/components/MotionReveal";
import { getPublicServices, getPublicSettings } from "@/lib/data";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TV Repair Services in Kanker",
  description:
    "Explore all 10 electronics repair services at BHASKAR ELECTRONICS: LED/LCD TV repairing, power supply repair, motherboard repair, software solutions, monitor repair, Plasma, 4K/8K/OLED, display installation, display repair, and panel bonding.",
};

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([
    getPublicSettings(),
    getPublicServices(),
  ]);

  return (
    <PublicShell>
      {/* Header */}
      <section className="bg-brand-black text-white py-16 sm:py-20">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-red">
              Our Services
            </span>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight">
              Comprehensive Television &amp; Display Repair Services
            </h1>
            <p className="mt-4 text-base sm:text-lg text-brand-silver leading-relaxed">
              Browse all repair and servicing solutions offered at {settings.businessName} in
              Kanker. Click any service to view more details or reach out directly on
              WhatsApp for assistance.
            </p>
          </div>
        </div>
      </section>

      {/* Jump links */}
      <section className="bg-brand-charcoal border-b border-white/10 py-4">
        <div className="container-site flex flex-wrap gap-2">
          {services.map((service) => (
            <a
              key={service.slug}
              href={`#${service.slug}`}
              className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-brand-silver hover:border-brand-red hover:text-white transition-colors"
            >
              {service.title}
            </a>
          ))}
        </div>
      </section>

      {/* Detailed Service Sections */}
      <section className="bg-brand-light py-14 sm:py-20">
        <div className="container-site space-y-10">
          {services.map((service, idx) => {
            const waUrl = buildWhatsAppUrl(
              settings.whatsappNumber,
              `Hello ${settings.businessName}, I need assistance with ${service.title}. Please contact me.`
            );
            const reverse = idx % 2 === 1;

            return (
              <MotionReveal key={service.slug} delay={0.03}>
                <article
                  id={service.slug}
                  className="scroll-mt-24 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    <div
                      className={`lg:col-span-5 ${reverse ? "lg:order-2" : ""} bg-brand-charcoal`}
                    >
                      <Image
                        src={service.imageUrl || "/images/hero-tv-repair.jpg"}
                        alt={service.title}
                        width={800}
                        height={600}
                        className="h-64 lg:h-full w-full object-cover"
                      />
                    </div>

                    <div
                      className={`lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between ${
                        reverse ? "lg:order-1" : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-red text-white shrink-0">
                            <ServiceIcon name={service.icon} className="h-5 w-5" />
                          </div>
                          <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                            Service {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-brand-black">
                          {service.title}
                        </h2>
                        <p className="mt-3 text-base leading-relaxed text-neutral-600">
                          {service.detailedDescription}
                        </p>

                        {service.commonProblems.length > 0 && (
                          <div className="mt-6">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-black mb-3">
                              Common Problems Addressed
                            </h3>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {service.commonProblems.map((prob) => (
                                <li
                                  key={prob}
                                  className="flex items-start gap-2 text-sm text-neutral-700"
                                >
                                  <CheckCircle2
                                    className="h-4 w-4 text-brand-red shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                  <span>{prob}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="mt-8 pt-6 border-t border-neutral-100 flex flex-wrap items-center gap-3">
                        <Link
                          href={`/contact?service=${encodeURIComponent(service.title)}`}
                          className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-red-hover transition-colors"
                        >
                          <span>Request Repair Assistance</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-brand-black hover:border-brand-black transition-colors"
                        >
                          <MessageCircle
                            className="h-4 w-4 text-[#16A34A]"
                            aria-hidden="true"
                          />
                          <span>WhatsApp Inquiry</span>
                        </a>
                        <Link
                          href={`/services/${service.slug}`}
                          className="inline-flex items-center gap-1 text-sm font-medium text-neutral-600 hover:text-brand-red px-2 py-2"
                        >
                          <span>Details</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </MotionReveal>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-black text-white py-14">
        <div className="container-site flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Not Sure Which Service Your TV Needs?
            </h2>
            <p className="mt-1.5 text-brand-silver text-sm sm:text-base">
              Call us or share the issue on WhatsApp for guidance.
            </p>
          </div>
          <a
            href={buildTelUrl(settings.primaryPhone)}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-6 py-3.5 text-sm font-semibold text-white hover:bg-brand-red-hover transition-colors shrink-0"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call {settings.primaryPhone}</span>
          </a>
        </div>
      </section>
    </PublicShell>
  );
}
