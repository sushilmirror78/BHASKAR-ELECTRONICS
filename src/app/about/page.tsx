import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Phone, MessageCircle, ArrowRight, CheckCircle2, User, MapPin } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { MotionReveal } from "@/components/MotionReveal";
import { getPublicServices, getPublicSettings } from "@/lib/data";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about BHASKAR ELECTRONICS, led by Virendra Bhaskar in Kanker, Chhattisgarh — specializing in LED/LCD TV repairing, motherboard & power supply servicing, display replacement, and panel bonding.",
};

export default async function AboutPage() {
  const [settings, services] = await Promise.all([
    getPublicSettings(),
    getPublicServices(),
  ]);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappMessage
  );

  return (
    <PublicShell>
      {/* Header Banner */}
      <section className="bg-brand-black text-white py-16 sm:py-20">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-red">
              About Us
            </span>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight">
              Dedicated to Television &amp; Display Repair Excellence
            </h1>
            <p className="mt-4 text-base sm:text-lg text-brand-silver leading-relaxed">
              {settings.aboutIntro}
            </p>
          </div>
        </div>
      </section>

      {/* Business & Owner Introduction */}
      <section className="bg-white py-16 sm:py-20">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <MotionReveal className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-neutral-200 shadow-card">
                <Image
                  src="/images/about-workshop.jpg"
                  alt="BHASKAR ELECTRONICS television servicing workshop"
                  width={800}
                  height={600}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </MotionReveal>

            <MotionReveal delay={0.08} className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-light px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-black border border-neutral-200">
                <User className="h-3.5 w-3.5 text-brand-red" aria-hidden="true" />
                <span>Owner &amp; Lead Technician</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-black">
                {settings.ownerName}
              </h2>
              <p className="text-base leading-relaxed text-neutral-600">
                {settings.ownerBio}
              </p>
              <div className="rounded-xl border border-neutral-200 bg-brand-light p-5 space-y-2">
                <div className="flex items-start gap-2.5 text-sm text-neutral-700">
                  <MapPin className="h-4 w-4 text-brand-red shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </div>
                <p className="text-xs text-neutral-500 pl-6">
                  Category: {settings.category}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={buildTelUrl(settings.primaryPhone)}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-5 py-3 text-sm font-semibold text-white hover:bg-brand-red-hover transition-colors"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call {settings.primaryPhone}</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-black px-5 py-3 text-sm font-semibold text-white hover:bg-brand-charcoal transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* Specialization & Services Overview */}
      <section className="bg-brand-light py-16 sm:py-20">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-red">
                Our Specialization
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-brand-black">
                Focused Television Repairing Expertise
              </h2>
              <p className="mt-4 text-base text-neutral-600 leading-relaxed">
                From power supply and motherboard faults to delicate panel bonding and
                display installation, we support multiple television technologies so
                customers can contact one dedicated workshop in Kanker.
              </p>
              <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 shadow-card">
                <Image
                  src="/images/panel-bonding.jpg"
                  alt="Macro close-up of TV motherboard and flex ribbon cable servicing"
                  width={800}
                  height={600}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-card">
                <h3 className="font-display text-xl font-bold text-brand-black mb-5">
                  Electronics Services Offered
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {services.map((service) => (
                    <li key={service.slug}>
                      <Link
                        href={`/services/${service.slug}`}
                        className="flex items-center gap-2.5 rounded-lg border border-neutral-100 bg-brand-light/70 px-3.5 py-2.5 text-sm font-medium text-brand-black hover:border-brand-red/40 hover:bg-white transition-colors"
                      >
                        <CheckCircle2
                          className="h-4 w-4 text-brand-red shrink-0"
                          aria-hidden="true"
                        />
                        <span>{service.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-6 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-neutral-600">
                    Need help checking whether your TV or monitor can be repaired?
                  </p>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:underline"
                  >
                    <span>Contact Us</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
