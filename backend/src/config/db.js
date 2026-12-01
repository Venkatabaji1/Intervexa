import mongoose from 'mongoose';
import config from './env.js';

let isConnected = false;

export async function connectDB() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = config.mongoUri;
  if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
    console.warn('⚠️ MONGO_URI is missing or contains placeholders. Check your .env file.');
    return null;
  }

  try {
    const start = Date.now();
    await mongoose.connect(uri, {
      dbName: config.dbName,
      serverSelectionTimeoutMS: 7000,
      connectTimeoutMS: 7000,
    });
    isConnected = true;
    const latency = Date.now() - start;
    console.log(`✅ Connected to MongoDB Atlas (${config.dbName}) in ${latency}ms`);
    return mongoose.connection;
  } catch (err) {
    isConnected = false;
    console.error('❌ MongoDB connection failed:', err.message);
    return null;
  }
}

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}

export async function checkDBHealth() {
  if (!isDBConnected()) {
    return {
      connected: false,
      error: 'MongoDB client is not connected. Check your MONGO_URI in .env.',
    };
  }
  try {
    const start = Date.now();
    await mongoose.connection.db.admin().ping();
    return {
      connected: true,
      latency_ms: Date.now() - start,
      database: mongoose.connection.name,
    };
  } catch (err) {
    return {
      connected: false,
      error: err.message,
    };
  }
}
