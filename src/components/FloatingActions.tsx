"use client";

import { Phone, MessageCircle } from "lucide-react";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/data";

export function FloatingActions({ settings }: { settings: PublicSiteSettings }) {
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage);

  return (
    <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col gap-3">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="WhatsApp Us"
        className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </a>
      <a
        href={buildTelUrl(settings.primaryPhone)}
        aria-label={`Call ${settings.primaryPhone}`}
        title={`Call ${settings.primaryPhone}`}
        className="flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-full bg-brand-red text-white shadow-lg transition-transform hover:scale-105 hover:bg-brand-red-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <Phone className="h-5 w-5" aria-hidden="true" />
      </a>
    </div>
  );
}
