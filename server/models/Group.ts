import mongoose, { Schema, Document } from 'mongoose';

export interface IGroup extends Document {
  name: string;
  coverUrl: string;
  description: string;
  privacy: 'public' | 'private';
  memberIds: string[];
  adminIds: string[];
  createdAt: number;
}

const GroupSchema = new Schema<IGroup>({
  name: { type: String, required: true },
  coverUrl: { type: String, default: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80' },
  description: { type: String, default: '' },
  privacy: { type: String, enum: ['public', 'private'], default: 'public' },
  memberIds: { type: [String], default: [] },
  adminIds: { type: [String], default: [] },
  createdAt: { type: Number, default: () => Date.now() }
});

GroupSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const Group: mongoose.Model<IGroup> = (mongoose.models.Group as mongoose.Model<IGroup>) || mongoose.model<IGroup>('Group', GroupSchema);
