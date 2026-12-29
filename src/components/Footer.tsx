import Link from "next/link";
import { Phone, Mail, MapPin, ArrowUpRight } from "lucide-react";
import { buildTelUrl, buildMapsSearchUrl } from "@/lib/constants";
import type { PublicService, PublicSiteSettings } from "@/lib/data";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer({
  settings,
  services,
}: {
  settings: PublicSiteSettings;
  services: PublicService[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-brand-black text-white border-t border-white/10">
      <div className="container-site py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block" aria-label={settings.businessName}>
              <BrandLogo size="footer" tone="on-dark" />
            </Link>
            <p className="text-sm leading-relaxed text-brand-silver max-w-sm">
              {settings.footerDescription}
            </p>
            <p className="text-xs text-brand-silver/80">
              Owner: <span className="text-white font-medium">{settings.ownerName}</span>
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { href: "/", label: "Home" },
                { href: "/about", label: "About Us" },
                { href: "/services", label: "Services" },
                { href: "/why-choose-us", label: "Why Choose Us" },
                { href: "/contact", label: "Contact Us" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-brand-silver hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* All Services */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Our Services
            </h3>
            <ul className="space-y-2 text-sm">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="text-brand-silver hover:text-white transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Contact Info
            </h3>
            <ul className="space-y-3 text-sm text-brand-silver">
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-brand-red shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <a
                    href={buildTelUrl(settings.primaryPhone)}
                    className="text-white hover:text-brand-red transition-colors font-medium"
                  >
                    +91 {settings.primaryPhone}
                  </a>
                  {settings.secondaryPhone && (
                    <a
                      href={buildTelUrl(settings.secondaryPhone)}
                      className="text-white hover:text-brand-red transition-colors font-medium"
                    >
                      +91 {settings.secondaryPhone}
                    </a>
                  )}
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-brand-red shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-brand-red shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="leading-relaxed">{settings.address}</p>
                  <a
                    href={buildMapsSearchUrl(settings.mapsQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-brand-red hover:underline"
                  >
                    <span>Open in Google Maps</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-silver/80">
          <p>
            © {year} {settings.businessName}. All rights reserved.
          </p>
          <p className="flex items-center gap-4">
            <span>{settings.category}</span>
            <Link href="/bhaskarelectronicsCNTRL/login" className="hover:text-white transition-colors">
              Admin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
