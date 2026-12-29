import mongoose, { Schema, type Document, type Model } from "mongoose";
import { INQUIRY_STATUSES, type InquiryStatus } from "@/lib/constants";

export interface IInquiry extends Document {
  customerName: string;
  mobileNumber: string;
  email: string;
  tvBrand: string;
  tvModel: string;
  problemDescription: string;
  status: InquiryStatus;
  adminNotes: string;
  ipHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InquirySchema = new Schema<IInquiry>(
  {
    customerName: { type: String, required: true, trim: true, maxlength: 120 },
    mobileNumber: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, default: "", trim: true, lowercase: true, maxlength: 160 },
    tvBrand: { type: String, required: true, trim: true, maxlength: 80 },
    tvModel: { type: String, default: "", trim: true, maxlength: 120 },
    problemDescription: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: INQUIRY_STATUSES,
      default: "New",
      index: true,
    },
    adminNotes: { type: String, default: "", trim: true, maxlength: 2000 },
    ipHash: { type: String, default: "" },
  },
  { timestamps: true }
);

InquirySchema.index({ createdAt: -1 });
InquirySchema.index({
  customerName: "text",
  mobileNumber: "text",
  tvBrand: "text",
  tvModel: "text",
});

export const Inquiry: Model<IInquiry> =
  mongoose.models.Inquiry || mongoose.model<IInquiry>("Inquiry", InquirySchema);
