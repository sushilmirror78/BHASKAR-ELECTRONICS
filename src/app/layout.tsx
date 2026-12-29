import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bhaskarelectronics.in";

export const viewport: Viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BHASKAR ELECTRONICS | Expert LED & LCD TV Repair in Kanker",
    template: "%s | BHASKAR ELECTRONICS",
  },
  description:
    "Professional LED/LCD TV repairing, motherboard & power supply repair, OLED/4K/8K TV services, display replacement, panel bonding, and monitor repair in Kanker, Chhattisgarh.",
  keywords: [
    "LED TV Repair in Kanker",
    "LCD TV Repair in Kanker",
    "TV Repairing Services Kanker",
    "LED Display Repair",
    "TV Motherboard Repair",
    "TV Power Supply Repair",
    "OLED TV Repair Services",
    "Panel Bonding Kanker",
    "Monitor Repairing Kanker",
    "BHASKAR ELECTRONICS",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "BHASKAR ELECTRONICS",
    title: "BHASKAR ELECTRONICS | Expert LED & LCD TV Repair Services",
    description:
      "Comprehensive LED/LCD TV repairing, motherboard & power supply servicing, display replacement, and panel bonding in Kanker, Chhattisgarh.",
    images: [
      {
        url: "/images/hero-tv-repair.jpg",
        width: 1200,
        height: 675,
        alt: "BHASKAR ELECTRONICS LED and LCD TV Repair Workbench",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BHASKAR ELECTRONICS | TV Repair Services in Kanker",
    description:
      "LED/LCD TV repairing, motherboard repair, power supply repair, display replacement, and panel bonding.",
    images: ["/images/hero-tv-repair.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen font-sans antialiased bg-white text-brand-black">
        {children}
      </body>
    </html>
  );
}
