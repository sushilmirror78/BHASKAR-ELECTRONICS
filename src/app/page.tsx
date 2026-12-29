import Link from "next/link";
import Image from "next/image";
import {
  Phone,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Layers,
  ScanLine,
  Users,
  Cpu,
  MapPin,
  Mail,
  CheckCircle2,
  ClipboardList,
  Wrench,
  Zap,
  Headphones,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ServiceIcon } from "@/components/ServiceIcon";
import { MotionReveal } from "@/components/MotionReveal";
import { HomeHero } from "@/components/HomeHero";
import { getPublicServices, getPublicSettings } from "@/lib/data";
import { buildTelUrl, buildWhatsAppUrl, buildMapsSearchUrl } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, services] = await Promise.all([
    getPublicSettings(),
    getPublicServices(),
  ]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappMessage
  );

  const whyFeatures = [
    {
      icon: Cpu,
      title: "Specialized TV Repair Services",
      desc: "Focused expertise dedicated to modern television electronics, boards, and display assemblies.",
    },
    {
      icon: Layers,
      title: "Multiple Repair Solutions",
      desc: "From power supply and motherboard faults to software issues and monitor servicing under one roof.",
    },
    {
      icon: ScanLine,
      title: "Display and Panel Repair Expertise",
      desc: "Practical handling of line defects, double images, COF ribbon bonding, and new display installation.",
    },
    {
      icon: ShieldCheck,
      title: "Professional Service Approach",
      desc: "Methodical troubleshooting and ESD-conscious handling for delicate internal components.",
    },
    {
      icon: Headphones,
      title: "Easy Communication",
      desc: "Reach us directly by phone call, WhatsApp message, or through our online repair inquiry form.",
    },
    {
      icon: MapPin,
      title: "Convenient Location in Kanker",
      desc: "Located on Main Road, Jhuniapara, in front of Gayatri Mandir and near HDFC Bank, Kanker.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Contact Us",
      desc: "Call us, send a WhatsApp message, or submit the online inquiry form.",
      icon: Phone,
    },
    {
      num: "02",
      title: "Explain Your TV Problem",
      desc: "Share your TV brand, model, and the symptom you are experiencing.",
      icon: ClipboardList,
    },
    {
      num: "03",
      title: "Get Repair Assistance",
      desc: "Receive guidance on inspection and bring your TV to our Kanker workshop.",
      icon: Headphones,
    },
    {
      num: "04",
      title: "Repair and Service Completion",
      desc: "After diagnosis and servicing, we notify you clearly once your TV is ready.",
      icon: CheckCircle2,
    },
  ];

  return (
    <PublicShell>
      <HomeHero settings={settings} services={services} />

      {/* Why Choose Us */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <MotionReveal className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-red">
                Our Approach
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-brand-black">
                Why Choose {settings.businessName}?
              </h2>
              <p className="mt-4 text-base text-neutral-600 leading-relaxed">
                We focus on honest fault assessment, specialized TV servicing capabilities,
                and straightforward customer communication so you know what to expect at
                every step.
              </p>
              <div className="mt-7 overflow-hidden rounded-2xl border border-neutral-200 shadow-card">
                <Image
                  src="/images/about-workshop.jpg"
                  alt="Organized television repair workshop at BHASKAR ELECTRONICS"
                  width={800}
                  height={600}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </MotionReveal>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {whyFeatures.map((feature, idx) => (
                <MotionReveal key={feature.title} delay={idx * 0.06} hover>
                  <div className="h-full rounded-2xl border border-neutral-200 bg-brand-light p-6 transition-colors hover:border-brand-black/30">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-red text-white">
                      <feature.icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-brand-black">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {feature.desc}
                    </p>
                  </div>
                </MotionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Repair Process */}
      <section className="bg-brand-black text-white py-16 sm:py-20 lg:py-24">
        <div className="container-site">
          <MotionReveal className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-red">
              Simple Workflow
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight">
              How Our Repair Process Works
            </h2>
            <p className="mt-3 text-base text-brand-silver">
              Four straightforward steps to get repair assistance for your television or
              monitor.
            </p>
          </MotionReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, idx) => (
              <MotionReveal key={step.num} delay={idx * 0.08} hover>
                <div className="relative flex h-full flex-col rounded-2xl border border-white/10 bg-brand-charcoal p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl font-bold text-brand-red">
                      {step.num}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5 text-white">
                      <step.icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-silver">
                    {step.desc}
                  </p>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Call To Action Section */}
      <section className="bg-brand-red text-white py-14 sm:py-16">
        <div className="container-site flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Having Trouble With Your Television?
            </h2>
            <p className="mt-2.5 text-base sm:text-lg text-white/90">
              Get in touch with {settings.businessName} for professional TV repair and
              servicing assistance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={buildTelUrl(settings.primaryPhone)}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-black px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-charcoal"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call Now</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-brand-black transition-colors hover:bg-brand-light"
            >
              <MessageCircle className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
              <span>WhatsApp Now</span>
            </a>
          </div>
        </div>
      </section>

      {/* Contact Preview */}
      <section className="bg-brand-light py-16 sm:py-20">
        <div className="container-site">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <MotionReveal hover className="h-full rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-black text-white">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-brand-black">
                Workshop Location
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {settings.address}
              </p>
              <a
                href={buildMapsSearchUrl(settings.mapsQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:underline"
              >
                <span>Search on Google Maps</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </MotionReveal>

            <MotionReveal hover className="h-full rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-black text-white">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-brand-black">
                Phone Numbers
              </h3>
              <div className="mt-2 space-y-1.5 text-sm">
                <a
                  href={buildTelUrl(settings.primaryPhone)}
                  className="block font-semibold text-brand-black hover:text-brand-red transition-colors"
                >
                  +91 {settings.primaryPhone}
                </a>
                {settings.secondaryPhone && (
                  <a
                    href={buildTelUrl(settings.secondaryPhone)}
                    className="block font-semibold text-brand-black hover:text-brand-red transition-colors"
                  >
                    +91 {settings.secondaryPhone}
                  </a>
                )}
              </div>
              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-red hover:underline"
              >
                <span>Send Repair Inquiry</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </MotionReveal>

            <MotionReveal hover className="h-full rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-black text-white">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-brand-black">
                Email Address
              </h3>
              <a
                href={`mailto:${settings.email}`}
                className="mt-2 block text-sm font-medium text-neutral-700 hover:text-brand-red break-all transition-colors"
              >
                {settings.email}
              </a>
              <p className="mt-2 text-xs text-neutral-500">
                Owner: {settings.ownerName}
              </p>
            </MotionReveal>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
