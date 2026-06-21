import mongoose, { Document, Schema } from 'mongoose';

export interface IShopSettings extends Document {
  shopName: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  logoUrl?: string;
  coverImageUrl?: string;
  openingTime: string; // e.g., "09:00"
  closingTime: string; // e.g., "18:00"
  breakStart?: string; // e.g., "12:00"
  breakEnd?: string;   // e.g., "13:00"
  slotDuration: number; // default 30 min
  closedDays: number[]; // 0=Sun...6=Sat
  isOpen: boolean;
  updatedAt: Date;
}

const ShopSettingsSchema = new Schema<IShopSettings>(
  {
    shopName: { type: String, required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    description: { type: String, required: true },
    logoUrl: { type: String },
    coverImageUrl: { type: String },
    openingTime: { type: String, required: true, default: '09:00' },
    closingTime: { type: String, required: true, default: '18:00' },
    breakStart: { type: String },
    breakEnd: { type: String },
    slotDuration: { type: Number, required: true, default: 30 },
    closedDays: { type: [Number], default: [0] }, // Default closed on Sunday
    isOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ShopSettings = mongoose.model<IShopSettings>('ShopSettings', ShopSettingsSchema);
