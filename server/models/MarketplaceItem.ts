import mongoose, { Schema, Document } from 'mongoose';

export interface IMarketplaceItem extends Document {
  title: string;
  price: number;
  currency: string;
  location: string;
  category: string;
  description: string;
  imageUrl: string;
  sellerId: string;
  isSold: boolean;
  createdAt: number;
}

const MarketplaceItemSchema = new Schema<IMarketplaceItem>({
  title: { type: String, required: true },
  price: { type: Number, required: true },
  currency: { type: String, default: '৳' },
  location: { type: String, default: 'Dhaka, Bangladesh' },
  category: { type: String, default: 'General' },
  description: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  sellerId: { type: String, required: true, index: true },
  isSold: { type: Boolean, default: false },
  createdAt: { type: Number, default: () => Date.now() }
});

MarketplaceItemSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const MarketplaceItem: mongoose.Model<IMarketplaceItem> = (mongoose.models.MarketplaceItem as mongoose.Model<IMarketplaceItem>) || mongoose.model<IMarketplaceItem>('MarketplaceItem', MarketplaceItemSchema);
