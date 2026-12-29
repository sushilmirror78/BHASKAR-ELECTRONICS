import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISiteSettings extends Document {
  key: string;
  googleAuthEnabled: boolean;
  pausedFunctions: string[];
  blockedIpHashes: string[];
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
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, unique: true, default: "main" },
    googleAuthEnabled: { type: Boolean, default: false },
    pausedFunctions: { type: [String], default: [] },
    blockedIpHashes: { type: [String], default: [] },
    businessName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    primaryPhone: { type: String, required: true, trim: true },
    secondaryPhone: { type: String, default: "", trim: true },
    whatsappNumber: { type: String, required: true, trim: true },
    whatsappMessage: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    shortAddress: { type: String, required: true, trim: true },
    mapsQuery: { type: String, required: true, trim: true },
    announcementText: { type: String, required: true, trim: true },
    heroHeading: { type: String, required: true, trim: true },
    heroSubheading: { type: String, required: true, trim: true },
    heroDescription: { type: String, required: true, trim: true },
    footerDescription: { type: String, required: true, trim: true },
    aboutIntro: { type: String, required: true, trim: true },
    ownerBio: { type: String, required: true, trim: true },
    serviceHours: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
