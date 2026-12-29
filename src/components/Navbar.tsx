"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, PhoneCall, Home, ChevronDown, ArrowRight } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/data";
import { BrandLogo } from "@/components/BrandLogo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/why-choose-us", label: "Why Choose Us" },
  { href: "/contact", label: "Contact Us" },
];

export function Navbar({ settings }: { settings: PublicSiteSettings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 shadow-[0_3px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
      <div className="mx-auto flex h-[76px] w-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:h-[86px] sm:px-6 xl:px-4">
        <Link
          href="/"
            className="flex shrink-0 items-center gap-2 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red"
          aria-label={`${settings.businessName} Home`}
        >
          <BrandLogo size="header" />
        </Link>

        <nav className="hidden items-center gap-2 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 ${
                  active
                    ? "bg-brand-red text-white shadow-[0_8px_20px_rgba(237,23,23,0.2)]"
                    : "text-neutral-800 hover:bg-neutral-100 hover:text-brand-red"
                }`}
              >
                {link.href === "/" && <Home className="h-4 w-4" aria-hidden="true" />}
                {link.label}
                {link.href === "/services" && <ChevronDown className="h-4 w-4" aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(237,23,23,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-red-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-black"
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            <span>Get in Touch</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-neutral-900 hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red lg:hidden"
          aria-expanded={open}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="mobile-menu-enter border-t border-neutral-200 bg-white lg:hidden">
          <nav
            className="container-site flex flex-col gap-1 py-4"
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 hover:translate-x-1 ${
                    active
                    ? "bg-brand-red text-white"
                    : "text-neutral-800 hover:bg-neutral-100 hover:text-brand-red"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/contact"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-3 text-base font-semibold text-white hover:bg-brand-red-hover transition-colors"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span>Get in Touch</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
