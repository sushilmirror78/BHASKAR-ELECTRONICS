import { Phone, MapPin, Mail, MessageCircle } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/data";

export function AnnouncementBar({ settings }: { settings: PublicSiteSettings }) {
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage);

  return (
    <div className="bg-[#111315] text-white">
      <div className="mx-auto flex min-h-10 w-full max-w-[1600px] flex-wrap items-center justify-between gap-x-5 gap-y-2 px-3 py-2 text-[11px] font-medium sm:text-xs lg:flex-nowrap">
        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.mapsQuery)}`} target="_blank" rel="noopener noreferrer" className="hidden min-w-0 items-center gap-2 text-white/90 transition-colors hover:text-white lg:flex">
          <MapPin className="h-4 w-4 shrink-0 text-brand-red" aria-hidden="true" />
          <span className="truncate">{settings.address}</span>
        </a>
        <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end sm:gap-4">
          <a href={buildTelUrl(settings.primaryPhone)} className="inline-flex items-center gap-1.5 whitespace-nowrap hover:text-white/75">
            <Phone className="h-4 w-4 text-brand-red" aria-hidden="true" />
            <span>{settings.primaryPhone}</span>
          </a>
          {settings.secondaryPhone && <span className="hidden h-4 w-px bg-white/30 sm:block" aria-hidden="true" />}
          {settings.secondaryPhone && <a href={buildTelUrl(settings.secondaryPhone)} className="hidden items-center gap-1.5 whitespace-nowrap hover:text-white/75 sm:inline-flex"><MessageCircle className="h-4 w-4 text-brand-red" aria-hidden="true" /><span>{settings.secondaryPhone}</span></a>}
          <span className="hidden h-4 w-px bg-white/30 md:block" aria-hidden="true" />
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 whitespace-nowrap hover:text-white/75 md:inline-flex"><MessageCircle className="h-4 w-4 text-brand-red" aria-hidden="true" /><span>WhatsApp</span></a>
          <span className="hidden h-4 w-px bg-white/30 lg:block" aria-hidden="true" />
          <a href={`mailto:${settings.email}`} className="hidden items-center gap-1.5 whitespace-nowrap hover:text-white/75 lg:inline-flex"><Mail className="h-4 w-4 text-brand-red" aria-hidden="true" /><span>{settings.email}</span></a>
        </div>
      </div>
    </div>
  );
}
