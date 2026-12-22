import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

import mongoose from 'mongoose';

/**
 * Connect to MongoDB using the MONGO_URI environment variable.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not set in server/.env');
  }

  const conn = await mongoose.connect(uri);
  console.log('MongoDB connected');
  return conn;
}
