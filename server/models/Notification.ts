import mongoose, { Schema, Document } from 'mongoose';

export interface INotificationItem extends Document {
  recipientId: string;
  actorId: string;
  type: 'like' | 'comment' | 'friend_request' | 'friend_accept' | 'admin_announcement' | 'marketplace' | 'group_invite';
  targetId?: string;
  message: string;
  isRead: boolean;
  createdAt: number;
}

const NotificationItemSchema = new Schema<INotificationItem>({
  recipientId: { type: String, required: true, index: true },
  actorId: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['like', 'comment', 'friend_request', 'friend_accept', 'admin_announcement', 'marketplace', 'group_invite'],
    required: true 
  },
  targetId: { type: String },
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Number, default: () => Date.now() }
});

NotificationItemSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const NotificationItem: mongoose.Model<INotificationItem> = (mongoose.models.NotificationItem as mongoose.Model<INotificationItem>) || mongoose.model<INotificationItem>('NotificationItem', NotificationItemSchema);
