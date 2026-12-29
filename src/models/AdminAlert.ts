import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAdminAlert extends Document {
  actorId?: string;
  actorEmail: string;
  actorRole: "admin" | "staff" | "public" | "system";
  action: string;
  target: string;
  summary: string;
  severity: "info" | "warning" | "critical";
  ipHash: string;
  resolvedAt?: Date;
  createdAt: Date;
}

const AdminAlertSchema = new Schema<IAdminAlert>({
  actorId: { type: String, default: "" },
  actorEmail: { type: String, default: "" },
  actorRole: { type: String, enum: ["admin", "staff", "public", "system"], required: true },
  action: { type: String, required: true, trim: true, maxlength: 80 },
  target: { type: String, default: "", trim: true, maxlength: 120 },
  summary: { type: String, required: true, trim: true, maxlength: 300 },
  severity: { type: String, enum: ["info", "warning", "critical"], default: "info" },
  ipHash: { type: String, default: "", maxlength: 24 },
  resolvedAt: { type: Date, default: null },
}, { timestamps: { createdAt: true, updatedAt: false } });

AdminAlertSchema.index({ createdAt: -1 });

export const AdminAlert: Model<IAdminAlert> = mongoose.models.AdminAlert || mongoose.model<IAdminAlert>("AdminAlert", AdminAlertSchema);
