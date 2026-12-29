"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, PhoneCall, ShieldCheck, Settings, Zap, Headset } from "lucide-react";
import type { PublicService, PublicSiteSettings } from "@/lib/data";
import { buildTelUrl } from "@/lib/constants";
import { ServiceIcon } from "@/components/ServiceIcon";
import { useLanguage } from "@/components/LanguageProvider";

const slides = [
  {
    image: "/images/hero-tv-repair.jpg",
    title: "Professional",
    highlight: "TV Repair",
    description: "Expert LED, LCD, OLED TV and monitor repair from a trusted local team.",
  },
  {
    image: "/images/panel-bonding.jpg",
    title: "Display & Panel",
    highlight: "Repair",
    description: "Careful display inspection, panel replacement, and bonding services.",
  },
  {
    image: "/images/about-workshop.jpg",
    title: "Board-Level",
    highlight: "Servicing",
    description: "Methodical motherboard, power supply, and component-level diagnostics.",
  },
  {
    image: "/images/hero-repair-circuit.jpg",
    title: "Precision Circuit",
    highlight: "Repair",
    description: "Detailed inspection and repair for electronic boards and components.",
  },
  {
    image: "/images/hero-motherboard-repair.jpg",
    title: "Experienced Repair",
    highlight: "Technicians",
    description: "Careful troubleshooting at a fully equipped electronics workbench.",
  },
  {
    image: "/images/hero-repair-shop.jpg",
    title: "Electronics Workshop",
    highlight: "Services",
    description: "Reliable repair support for televisions and everyday electronics.",
  },
];

export function HomeHero({ settings, services }: { settings: PublicSiteSettings; services: PublicService[] }) {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const slide = slides[active];
  const featuredServices = ["LED/LCD TV Repairing", "Motherboard Repair", "Power Supply Repair", "Monitor Repairing"]
    .map((title) => services.find((service) => service.title === title))
    .filter((service): service is PublicService => Boolean(service));
  const serviceDescriptions: Record<string, string> = {
    "LED/LCD TV Repairing": "Fast & reliable service",
    "Motherboard Repair": "Expert solutions",
    "Power Supply Repair": "Long-lasting performance",
    "Monitor Repairing": "Professional service",
  };

  useEffect(() => {
    // Warm every slide so a background is ready when the carousel advances.
    slides.slice(1).forEach(({ image }) => {
      const preload = new window.Image();
      preload.src = image;
    });
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  const move = (step: number) => setActive((current) => (current + step + slides.length) % slides.length);

  return (
    <section className="home-hero relative isolate min-h-[700px] overflow-hidden bg-[#111719] text-white sm:min-h-[760px] lg:min-h-[780px]">
      <AnimatePresence mode="sync">
        <motion.div
          key={slide.image}
          className="absolute inset-0 z-0"
          initial={{ opacity: 0, scale: 1.035 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        >
          <Image src={slide.image} alt={`${slide.title} ${slide.highlight} at the electronics workshop`} fill priority={active === 0} sizes="100vw" className="object-cover object-center" />
        </motion.div>
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(90deg,rgba(7,12,15,.76)_0%,rgba(7,12,15,.68)_34%,rgba(7,12,15,.34)_63%,rgba(7,12,15,.08)_100%)]" />
      <div aria-hidden="true" className="hero-red-slash pointer-events-none absolute left-0 top-0 z-10 h-44 w-24 bg-brand-red sm:h-56 sm:w-32" />
      <div className="relative z-20 mx-auto flex min-h-[700px] w-full max-w-[1600px] flex-col px-4 pb-10 pt-10 sm:min-h-[760px] sm:px-6 sm:pb-12 sm:pt-14 lg:min-h-[780px] lg:px-3 lg:pb-14 lg:pt-20 xl:pt-[104px]">
        <div className="max-w-4xl pb-1 pl-0 sm:pl-4 lg:pl-10 xl:pl-14">
          <AnimatePresence mode="wait">
            <motion.div key={slide.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45 }}>
              <h1 className="max-w-4xl font-display text-[2rem] leading-[1.08] tracking-[-.04em] min-[420px]:text-4xl sm:text-5xl lg:text-6xl xl:text-[4.15rem]">
                <span className="block font-extrabold uppercase">{settings.businessName}</span>
                <span className="mt-1 block font-normal">{t(slide.title)} <span className="font-extrabold text-brand-red">{t(slide.highlight)}</span></span>
              </h1>
              <p className="mt-5 max-w-2xl text-base font-medium leading-relaxed text-white/90 sm:text-xl">{t(slide.description)}</p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href={buildTelUrl(settings.primaryPhone)} className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-neutral-950 shadow-xl transition-all duration-200 hover:-translate-y-1 hover:bg-neutral-100 sm:px-8 sm:text-base">
              <PhoneCall className="h-5 w-5 fill-brand-red text-brand-red" aria-hidden="true" />
              {t("Request a Repair")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-black/25 py-2 text-xs font-bold text-white sm:mt-7 sm:gap-x-6 sm:text-sm lg:text-base">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-white" aria-hidden="true" /> {t("Trusted Service")}</span>
            <span className="hidden h-7 w-px bg-white/70 sm:block" aria-hidden="true" />
            <span className="inline-flex items-center gap-2"><Zap className="h-5 w-5 fill-white" aria-hidden="true" /> {t("Skilled Repair")}</span>
            <span className="hidden h-7 w-px bg-white/70 sm:block" aria-hidden="true" />
            <span className="inline-flex items-center gap-2"><Settings className="h-5 w-5 fill-white" aria-hidden="true" /> {t("Expert Technical Team")}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 sm:mt-5" role="group" aria-label="Choose hero slide">
          {slides.map((item, index) => <button key={item.title} type="button" onClick={() => setActive(index)} aria-label={`Show slide ${index + 1}`} aria-current={active === index ? "true" : undefined} className={`h-2.5 rounded-full transition-all ${active === index ? "w-8 bg-brand-red" : "w-2.5 bg-white/85 hover:bg-white"}`} />)}
        </div>

        <div className="mt-4 text-center sm:mt-5">
          <div className="mx-auto flex max-w-4xl items-center justify-center gap-3 sm:gap-5">
            <span className="h-0.5 flex-1 bg-brand-red" aria-hidden="true" />
            <Link href="/services" className="inline-flex items-center gap-2 rounded-full bg-brand-red px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_7px_18px_rgba(237,23,23,.28)] transition hover:-translate-y-0.5 hover:bg-brand-red-hover sm:px-6 sm:text-base">
              <Headset className="h-5 w-5" aria-hidden="true" /> {t("Our Services")}
            </Link>
            <span className="h-0.5 flex-1 bg-brand-red" aria-hidden="true" />
          </div>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white min-[420px]:text-3xl sm:text-4xl">
            {t("Professional")} <span className="text-brand-red">{t("Service Quality")}</span>
          </h2>
          <p className="mt-1 text-sm font-medium text-white/90 sm:text-lg">{t("Reliable repair solutions for your television and electronic devices.")}</p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:mt-8 xl:grid-cols-4 xl:gap-5">
          {featuredServices.map((service) => (
            <Link key={service.slug} href={`/services/${service.slug}`} className="group flex min-h-[92px] items-center gap-2.5 rounded-2xl border border-white/70 bg-white/90 px-3 text-neutral-950 shadow-[0_12px_30px_rgba(0,0,0,.2)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-white sm:min-h-[100px] sm:gap-3.5 sm:rounded-[1.55rem] sm:px-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-red text-white shadow-[0_6px_16px_rgba(237,23,23,.25)] transition-transform duration-300 group-hover:scale-105 sm:h-14 sm:w-14">
                <ServiceIcon name={service.icon} className="h-7 w-7" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-sm font-extrabold leading-tight sm:text-lg">{service.title}</span>
                <span className="mt-1 block overflow-hidden text-ellipsis whitespace-nowrap text-xs font-medium capitalize text-neutral-600">{serviceDescriptions[service.title] ?? service.shortDescription}</span>
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-brand-red/60 text-brand-red transition-all group-hover:bg-brand-red group-hover:text-white sm:h-9 sm:w-9">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>


      </div>

      <button type="button" onClick={() => move(-1)} aria-label="Previous hero slide" className="absolute left-3 top-[29%] z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur transition hover:bg-brand-red sm:flex lg:left-6">
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button type="button" onClick={() => move(1)} aria-label="Next hero slide" className="absolute right-3 top-[29%] z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur transition hover:bg-brand-red sm:flex lg:right-6">
        <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </section>
  );
}
