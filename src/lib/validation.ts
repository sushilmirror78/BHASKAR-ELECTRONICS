import { z } from "zod";
import { INQUIRY_STATUSES } from "@/lib/constants";

export const inquirySchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name is too long."),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{10,16}$/, "Please enter a valid 10-digit mobile number."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .or(z.literal(""))
    .optional()
    .default(""),
  tvBrand: z
    .string()
    .trim()
    .min(2, "Please enter your TV or monitor brand.")
    .max(80, "Brand name is too long."),
  tvModel: z.string().trim().max(120, "Model number is too long.").optional().default(""),
  problemDescription: z
    .string()
    .trim()
    .min(10, "Please describe the problem in at least 10 characters.")
    .max(2000, "Description is too long."),
  // Honeypot field for basic spam prevention
  website: z.string().optional().default(""),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(120),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  shortDescription: z.string().trim().min(10, "Short description is required.").max(400),
  detailedDescription: z.string().trim().min(20, "Detailed description is required.").max(3000),
  icon: z.string().trim().min(1).max(40).default("Tv"),
  imageUrl: z.string().trim().max(400).default("/images/hero-tv-repair.jpg"),
  commonProblems: z.array(z.string().trim().min(2).max(240)).default([]),
  order: z.coerce.number().int().min(0).max(999).default(10),
  isActive: z.boolean().default(true),
});

export const settingsSchema = z.object({
  googleAuthEnabled: z.boolean().optional().default(false),
  businessName: z.string().trim().min(2).max(120),
  ownerName: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(160),
  primaryPhone: z.string().trim().min(8).max(20),
  secondaryPhone: z.string().trim().max(20).optional().default(""),
  whatsappNumber: z.string().trim().min(8).max(20),
  whatsappMessage: z.string().trim().min(5).max(500),
  email: z.string().trim().email(),
  address: z.string().trim().min(10).max(400),
  shortAddress: z.string().trim().min(5).max(200),
  mapsQuery: z.string().trim().min(5).max(300),
  announcementText: z.string().trim().min(5).max(240),
  heroHeading: z.string().trim().min(5).max(160),
  heroSubheading: z.string().trim().min(5).max(240),
  heroDescription: z.string().trim().min(10).max(500),
  footerDescription: z.string().trim().min(10).max(400),
  aboutIntro: z.string().trim().min(10).max(1200),
  ownerBio: z.string().trim().min(10).max(1200),
  serviceHours: z.string().trim().max(200).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password is required."),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
