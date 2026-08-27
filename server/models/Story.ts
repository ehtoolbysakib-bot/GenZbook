import mongoose, { Schema, Document } from 'mongoose';

export interface IStory extends Document {
  authorId: string;
  mediaUrl?: string;
  mediaType: 'image' | 'text';
  textContent?: string;
  bgColor?: string;
  createdAt: number;
  viewers: string[];
}

const StorySchema = new Schema<IStory>({
  authorId: { type: String, required: true, index: true },
  mediaUrl: { type: String },
  mediaType: { type: String, enum: ['image', 'text'], default: 'image' },
  textContent: { type: String },
  bgColor: { type: String, default: 'from-blue-600 to-indigo-600' },
  createdAt: { type: Number, default: () => Date.now() },
  viewers: { type: [String], default: [] }
});

StorySchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const Story: mongoose.Model<IStory> = (mongoose.models.Story as mongoose.Model<IStory>) || mongoose.model<IStory>('Story', StorySchema);
