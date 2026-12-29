import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IService extends Document {
  slug: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  icon: string;
  imageUrl: string;
  commonProblems: string[];
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    shortDescription: { type: String, required: true, trim: true, maxlength: 400 },
    detailedDescription: { type: String, required: true, trim: true, maxlength: 3000 },
    icon: { type: String, default: "Tv", trim: true },
    imageUrl: { type: String, default: "/images/hero-tv-repair.jpg", trim: true },
    commonProblems: { type: [String], default: [] },
    order: { type: Number, default: 10 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

ServiceSchema.index({ order: 1, createdAt: 1 });

export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>("Service", ServiceSchema);
