import mongoose, { Schema, Document } from 'mongoose';

export interface IChatMessage {
  id: string;
  senderId: string;
  text?: string;
  mediaUrl?: string;
  isAudio?: boolean;
  audioDuration?: number;
  createdAt: number;
  status: 'sent' | 'delivered' | 'seen';
}

export interface IConversation extends Document {
  participantIds: string[];
  lastMessage: string;
  lastMessageTime: number;
  unreadCount: number;
  messages: IChatMessage[];
}

const ChatMessageSchema = new Schema<IChatMessage>({
  id: { type: String, required: true },
  senderId: { type: String, required: true },
  text: { type: String },
  mediaUrl: { type: String },
  isAudio: { type: Boolean, default: false },
  audioDuration: { type: Number },
  createdAt: { type: Number, default: () => Date.now() },
  status: { type: String, enum: ['sent', 'delivered', 'seen'], default: 'delivered' }
}, { _id: false });

const ConversationSchema = new Schema<IConversation>({
  participantIds: { type: [String], required: true, index: true },
  lastMessage: { type: String, default: '' },
  lastMessageTime: { type: Number, default: () => Date.now(), index: true },
  unreadCount: { type: Number, default: 0 },
  messages: { type: [ChatMessageSchema], default: [] }
});

ConversationSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const Conversation: mongoose.Model<IConversation> = (mongoose.models.Conversation as mongoose.Model<IConversation>) || mongoose.model<IConversation>('Conversation', ConversationSchema);
