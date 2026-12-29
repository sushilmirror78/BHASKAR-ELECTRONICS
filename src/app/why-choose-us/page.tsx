import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Tv,
  Cpu,
  ScanLine,
  Zap,
  MessageCircle,
  MapPin,
  Phone,
  ArrowRight,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { MotionReveal } from "@/components/MotionReveal";
import { getPublicSettings } from "@/lib/data";
import { buildTelUrl, buildWhatsAppUrl, buildMapsSearchUrl } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Why Choose Us",
  description:
    "Discover why customers in Kanker contact BHASKAR ELECTRONICS for specialized LED/LCD TV repair, motherboard & power supply servicing, display replacement, and panel bonding.",
};

export default async function WhyChooseUsPage() {
  const settings = await getPublicSettings();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappMessage
  );

  const pillars = [
    {
      icon: Tv,
      title: "Specialized Television Repair Services",
      desc: "Our primary focus is television and monitor servicing — allowing dedicated tools, diagnostic workflow, and attention to display electronics.",
    },
    {
      icon: Cpu,
      title: "Multiple Television Technologies Supported",
      desc: "We service LED, LCD, Plasma, Smart TVs, 4K, 8K, OLED sets, and desktop LCD/LED monitors across major brands.",
    },
    {
      icon: ScanLine,
      title: "Display Repair & Installation Solutions",
      desc: "From diagnosing T-Con and line defects to COF panel bonding and clean new display installation when a screen cannot be repaired.",
    },
    {
      icon: Zap,
      title: "Motherboard & Power Supply Repair",
      desc: "Targeted board-level troubleshooting for dead TVs, surge-damaged SMPS boards, boot loops, HDMI faults, and audio/video issues.",
    },
    {
      icon: MessageCircle,
      title: "Customer-Friendly Communication",
      desc: "Easy, direct access to the workshop via phone calls, WhatsApp, and our online inquiry form — no confusing call centers.",
    },
    {
      icon: MapPin,
      title: "Convenient Business Location",
      desc: "Easy to find on Main Road, Jhuniapara, in front of Gayatri Mandir and near HDFC Bank in Kanker, Chhattisgarh.",
    },
  ];

  return (
    <PublicShell>
      <section className="bg-brand-black text-white py-16 sm:py-20">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-red">
              Why Choose Us
            </span>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight">
              A Focused, Transparent Approach to TV Servicing
            </h1>
            <p className="mt-4 text-base sm:text-lg text-brand-silver leading-relaxed">
              Modern televisions combine delicate display glass, high-voltage power stages,
              and smart motherboards. {settings.businessName} provides practical, dedicated
              repair assistance right here in Kanker.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-brand-light py-16 sm:py-20">
        <div className="container-site grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map((pillar, idx) => (
            <MotionReveal key={pillar.title} delay={idx * 0.05}>
              <div className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-7 shadow-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-red text-white">
                  <pillar.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-5 font-display text-xl font-bold text-brand-black">
                  {pillar.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  {pillar.desc}
                </p>
              </div>
            </MotionReveal>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="container-site grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-neutral-200 shadow-card">
            <Image
              src="/images/panel-bonding.jpg"
              alt="Precision television PCB and ribbon inspection"
              width={800}
              height={600}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-3xl font-bold text-brand-black">
              Visit Our Workshop or Reach Out Online
            </h2>
            <p className="text-base text-neutral-600 leading-relaxed">
              {settings.address}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={buildTelUrl(settings.primaryPhone)}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-red px-5 py-3 text-sm font-semibold text-white hover:bg-brand-red-hover transition-colors"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call Now</span>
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
              <a
                href={buildMapsSearchUrl(settings.mapsQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-5 py-3 text-sm font-semibold text-brand-black hover:border-brand-black transition-colors"
              >
                <span>Open Map</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <div className="pt-2">
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:underline"
              >
                <span>Explore All Repair Services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
