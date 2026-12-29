import { getPublicServices, getPublicSettings } from "@/lib/data";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingActions } from "@/components/FloatingActions";
import { LocalBusinessJsonLd } from "@/components/LocalBusinessJsonLd";
import { LanguageProvider } from "@/components/LanguageProvider";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([
    getPublicSettings(),
    getPublicServices(),
  ]);

  return (
    <LanguageProvider>
      <div className="flex min-h-screen flex-col">
        <LocalBusinessJsonLd settings={settings} />
        <AnnouncementBar settings={settings} />
        <Navbar settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} services={services} />
        <FloatingActions settings={settings} />
      </div>
    </LanguageProvider>
  );
}
