import mongoose, { Schema, Document } from 'mongoose';

export interface ISettings extends Document {
  siteName: string;
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
  globalAnnouncement: string;
  announcementActive: boolean;
  dataSaverDefault: boolean;
  totalViews: number;
}

const SettingsSchema = new Schema<ISettings>({
  siteName: { type: String, default: 'GenZbook' },
  maintenanceMode: { type: Boolean, default: false },
  allowNewRegistrations: { type: Boolean, default: true },
  globalAnnouncement: { type: String, default: 'স্বাগতম GenZbook-এ! ফাস্ট এবং আধুনিক সোশ্যাল মিডিয়া প্ল্যাটফর্ম।' },
  announcementActive: { type: Boolean, default: true },
  dataSaverDefault: { type: Boolean, default: false },
  totalViews: { type: Number, default: 0 }
});

SettingsSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const Settings: mongoose.Model<ISettings> = (mongoose.models.Settings as mongoose.Model<ISettings>) || mongoose.model<ISettings>('Settings', SettingsSchema);
