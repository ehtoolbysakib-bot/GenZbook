import mongoose, { Schema, Document } from 'mongoose';

export interface IReportTicket extends Document {
  reporterId: string;
  targetType: 'post' | 'user' | 'story' | 'comment';
  targetId: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: number;
  moderatorNotes?: string;
}

const ReportTicketSchema = new Schema<IReportTicket>({
  reporterId: { type: String, required: true },
  targetType: { type: String, enum: ['post', 'user', 'story', 'comment'], required: true },
  targetId: { type: String, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['pending', 'resolved', 'dismissed'], default: 'pending' },
  createdAt: { type: Number, default: () => Date.now() },
  moderatorNotes: { type: String }
});

ReportTicketSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const ReportTicket: mongoose.Model<IReportTicket> = (mongoose.models.ReportTicket as mongoose.Model<IReportTicket>) || mongoose.model<IReportTicket>('ReportTicket', ReportTicketSchema);
