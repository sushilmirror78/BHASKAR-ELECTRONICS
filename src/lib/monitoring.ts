import { connectDB } from "@/lib/mongodb";
import { AdminAlert } from "@/models/AdminAlert";

export type MonitoredRole = "admin" | "staff" | "public" | "system";
const dedupeWindows = new Map<string, number>();

export async function recordAdminAlert(input: {
  actorId?: string;
  actorEmail?: string;
  actorRole: MonitoredRole;
  action: string;
  target?: string;
  summary: string;
  severity?: "info" | "warning" | "critical";
  ipHash?: string;
  dedupeKey?: string;
}) {
  if (input.dedupeKey) {
    const now = Date.now();
    if ((dedupeWindows.get(input.dedupeKey) || 0) > now) return;
    dedupeWindows.set(input.dedupeKey, now + 5 * 60 * 1000);
    if (dedupeWindows.size > 2000) for (const [key, until] of dedupeWindows) if (until <= now) dedupeWindows.delete(key);
  }
  try {
    await connectDB();
    await AdminAlert.create(input);
  } catch (error) {
    console.error("Could not write admin audit event:", error);
  }
}
