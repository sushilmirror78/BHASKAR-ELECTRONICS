import type { PublicSiteSettings } from "@/lib/data";

export function LocalBusinessJsonLd({ settings }: { settings: PublicSiteSettings }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bhaskarelectronics.in";

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    name: settings.businessName,
    description: settings.footerDescription,
    url: siteUrl,
    telephone: `+91-${settings.primaryPhone}`,
    email: settings.email,
    image: `${siteUrl}/images/hero-tv-repair.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "Main Road, Jhuniapara, In Front of Gayatri Mandir, Near HDFC Bank",
      addressLocality: "Kanker",
      addressRegion: "Chhattisgarh",
      postalCode: "494334",
      addressCountry: "IN",
    },
    areaServed: {
      "@type": "City",
      name: "Kanker",
    },
    founder: {
      "@type": "Person",
      name: settings.ownerName,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
