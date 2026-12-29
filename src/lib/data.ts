import { connectDB } from "@/lib/mongodb";
import { BUSINESS_DEFAULTS, DEFAULT_SERVICES } from "@/lib/constants";
import { Service } from "@/models/Service";
import { SiteSettings } from "@/models/SiteSettings";

export interface PublicSiteSettings {
  businessName: string;
  ownerName: string;
  category: string;
  primaryPhone: string;
  secondaryPhone: string;
  whatsappNumber: string;
  whatsappMessage: string;
  email: string;
  address: string;
  shortAddress: string;
  mapsQuery: string;
  announcementText: string;
  heroHeading: string;
  heroSubheading: string;
  heroDescription: string;
  footerDescription: string;
  aboutIntro: string;
  ownerBio: string;
  serviceHours: string;
}

export interface PublicService {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  icon: string;
  imageUrl: string;
  commonProblems: string[];
  order: number;
  isActive: boolean;
}

export async function getPublicSettings(): Promise<PublicSiteSettings> {
  try {
    await connectDB();
    const doc = await SiteSettings.findOne({ key: "main" }).lean();
    if (!doc) return { ...BUSINESS_DEFAULTS };
    return {
      businessName: doc.businessName,
      ownerName: doc.ownerName,
      category: doc.category,
      primaryPhone: doc.primaryPhone,
      secondaryPhone: doc.secondaryPhone || "",
      whatsappNumber: doc.whatsappNumber,
      whatsappMessage: doc.whatsappMessage,
      email: doc.email,
      address: doc.address,
      shortAddress: doc.shortAddress,
      mapsQuery: doc.mapsQuery,
      announcementText: doc.announcementText,
      heroHeading: doc.heroHeading,
      heroSubheading: doc.heroSubheading,
      heroDescription: doc.heroDescription,
      footerDescription: doc.footerDescription,
      aboutIntro: doc.aboutIntro,
      ownerBio: doc.ownerBio,
      serviceHours: doc.serviceHours || "",
    };
  } catch {
    return { ...BUSINESS_DEFAULTS };
  }
}

export async function getPublicServices(): Promise<PublicService[]> {
  try {
    await connectDB();
    const docs = await Service.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    if (!docs.length) {
      return DEFAULT_SERVICES.map((s, i) => ({
        ...s,
        id: `default-${i + 1}`,
      }));
    }
    return docs.map((d) => ({
      id: String(d._id),
      slug: d.slug,
      title: d.title,
      shortDescription: d.shortDescription,
      detailedDescription: d.detailedDescription,
      icon: d.icon,
      imageUrl: d.imageUrl,
      commonProblems: d.commonProblems || [],
      order: d.order ?? 10,
      isActive: Boolean(d.isActive),
    }));
  } catch {
    return DEFAULT_SERVICES.map((s, i) => ({
      ...s,
      id: `default-${i + 1}`,
    }));
  }
}

export async function getPublicServiceBySlug(slug: string): Promise<PublicService | null> {
  const services = await getPublicServices();
  return services.find((s) => s.slug === slug) ?? null;
}
