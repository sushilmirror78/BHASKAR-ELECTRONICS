import { connectDB } from "@/lib/mongodb";
import { SiteSettings } from "@/models/SiteSettings";

export const MANAGED_FUNCTIONS = {
  "inquiry-intake": "Public inquiry submissions",
  "inquiry-management": "Admin inquiry updates and deletion",
  "service-edits": "Service create, edit, and delete",
  "website-settings": "Website settings and Google sign-in changes",
  "staff-access": "Account creation and access changes",
} as const;

export type ManagedFunction = keyof typeof MANAGED_FUNCTIONS;

export async function isFunctionPaused(name: ManagedFunction): Promise<boolean> {
  try {
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "main" }).select("pausedFunctions").lean();
    return Boolean(settings?.pausedFunctions?.includes(name));
  } catch {
    return false;
  }
}

export async function isIpBlocked(ipHash: string): Promise<boolean> {
  try {
    await connectDB();
    const settings = await SiteSettings.findOne({ key: "main", blockedIpHashes: ipHash }).select("_id").lean();
    return Boolean(settings);
  } catch {
    return false;
  }
}
