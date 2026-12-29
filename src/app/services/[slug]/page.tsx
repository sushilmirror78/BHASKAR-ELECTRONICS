import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Phone,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ServiceIcon } from "@/components/ServiceIcon";
import {
  getPublicServiceBySlug,
  getPublicServices,
  getPublicSettings,
} from "@/lib/data";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublicServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: `${service.title} in Kanker`,
    description: service.shortDescription,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, services, service] = await Promise.all([
    getPublicSettings(),
    getPublicServices(),
    getPublicServiceBySlug(slug),
  ]);

  if (!service) notFound();

  const related = services.filter((s) => s.slug !== service.slug).slice(0, 3);
  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I need assistance with ${service.title}. Please contact me.`
  );

  return (
    <PublicShell>
      <section className="bg-brand-black text-white py-14 sm:py-20">
        <div className="container-site">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm text-brand-silver hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All Services</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-red text-white">
                <ServiceIcon name={service.icon} className="h-6 w-6" />
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
                {service.title}
              </h1>
              <p className="text-base sm:text-lg text-brand-silver leading-relaxed">
                {service.shortDescription}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={buildTelUrl(settings.primaryPhone)}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-6 py-3 text-sm font-semibold text-white hover:bg-brand-red-hover transition-colors"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-brand-charcoal px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                  <span>WhatsApp Inquiry</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-brand-charcoal shadow-dark-card">
                <Image
                  src={service.imageUrl || "/images/hero-tv-repair.jpg"}
                  alt={service.title}
                  width={1000}
                  height={650}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="container-site grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-black">
              Service Overview
            </h2>
            <p className="text-base leading-relaxed text-neutral-700">
              {service.detailedDescription}
            </p>

            {service.commonProblems.length > 0 && (
              <div className="pt-4">
                <h3 className="font-display text-lg font-bold text-brand-black mb-4">
                  Common Problems We Help With
                </h3>
                <ul className="space-y-3">
                  {service.commonProblems.map((prob) => (
                    <li
                      key={prob}
                      className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-brand-light p-4 text-sm text-neutral-800"
                    >
                      <CheckCircle2
                        className="h-5 w-5 text-brand-red shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{prob}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-2xl border border-neutral-200 bg-brand-light p-6 sm:p-8 space-y-5 sticky top-24">
              <h3 className="font-display text-xl font-bold text-brand-black">
                Need {service.title}?
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Contact {settings.businessName} in Kanker directly to share your TV brand,
                model, and problem details.
              </p>
              <div className="space-y-3">
                <Link
                  href={`/contact?service=${encodeURIComponent(service.title)}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-brand-red px-5 py-3 text-sm font-semibold text-white hover:bg-brand-red-hover transition-colors"
                >
                  <span>Send Online Inquiry</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={buildTelUrl(settings.primaryPhone)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-brand-black px-5 py-3 text-sm font-semibold text-white hover:bg-brand-charcoal transition-colors"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call {settings.primaryPhone}</span>
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-brand-black hover:border-brand-black transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
              <p className="text-xs text-neutral-500 pt-2 border-t border-neutral-200">
                Address: {settings.shortAddress}
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Services */}
      <section className="bg-brand-light py-14 sm:py-16 border-t border-neutral-200">
        <div className="container-site">
          <h2 className="font-display text-2xl font-bold text-brand-black mb-8">
            Other Repair Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={`/services/${rel.slug}`}
                className="group rounded-2xl border border-neutral-200 bg-white p-6 shadow-card hover:border-brand-red/40 transition-all"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-black text-white group-hover:bg-brand-red transition-colors">
                  <ServiceIcon name={rel.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-brand-black">
                  {rel.title}
                </h3>
                <p className="mt-2 text-sm text-neutral-600 line-clamp-2">
                  {rel.shortDescription}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-red">
                  <span>View Service</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
