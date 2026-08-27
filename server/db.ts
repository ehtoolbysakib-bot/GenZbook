import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://hotboybysakib_db_user:anayas-ludo@cluster0.zebdysh.mongodb.net/?appName=Cluster0';

let isConnected = false;

export async function connectDB() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    console.log('Connecting to MongoDB database for GenZbook...');
    const db = await mongoose.connect(MONGODB_URI, {
      dbName: 'genzbook_db',
      serverSelectionTimeoutMS: 8000,
    });
    isConnected = true;
    console.log('Successfully connected to MongoDB Cluster:', db.connection.name);
    return db.connection;
  } catch (error: any) {
    console.error('MongoDB connection error:', error.message);
    // Don't crash server immediately, allow retry on subsequent requests
    return null;
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}
