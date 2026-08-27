import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  username: string;
  email: string;
  gender: 'male' | 'female' | 'other';
  dob: string;
  password?: string;
  avatar: string;
  coverPhoto?: string;
  bio: string;
  livesIn: string;
  from: string;
  worksAt: string;
  education: string;
  relationship: string;
  joinedDate: string;
  isVerified: boolean;
  role: 'admin' | 'moderator' | 'user';
  isBanned: boolean;
  friends: string[];
  friendRequestsReceived: string[];
  friendRequestsSent: string[];
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true, index: true },
  email: { type: String, required: true, unique: true, index: true, lowercase: true },
  gender: { type: String, enum: ['male', 'female', 'other'], default: 'male' },
  dob: { type: String, default: '' },
  password: { type: String, required: true },
  avatar: { 
    type: String, 
    default: '' 
  },
  coverPhoto: {
    type: String,
    default: ''
  },
  bio: { type: String, default: '' },
  livesIn: { type: String, default: 'Dhaka, Bangladesh' },
  from: { type: String, default: 'Bangladesh' },
  worksAt: { type: String, default: 'GenZbook Member' },
  education: { type: String, default: '' },
  relationship: { type: String, default: 'Single' },
  joinedDate: { type: String, default: () => new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) },
  isVerified: { type: Boolean, default: false },
  role: { type: String, enum: ['admin', 'moderator', 'user'], default: 'user' },
  isBanned: { type: Boolean, default: false },
  friends: { type: [String], default: [] },
  friendRequestsReceived: { type: [String], default: [] },
  friendRequestsSent: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now }
});

UserSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret: any) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    return ret;
  }
});

export const User: mongoose.Model<IUser> = (mongoose.models.User as mongoose.Model<IUser>) || mongoose.model<IUser>('User', UserSchema);
