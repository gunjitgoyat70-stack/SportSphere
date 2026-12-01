import dns from 'node:dns';
import mongoose from 'mongoose';

const resolveTargetDbName = (mongoUri) => {
  try {
    const parsed = new URL(mongoUri);
    const pathDb = parsed.pathname.replace(/^\/+/, '').trim();
    return pathDb || 'sportsphere';
  } catch {
    return 'sportsphere';
  }
};

export const connectDatabase = async (uri) => {
  const mongoUri = uri || process.env.MONGODB_URI;
  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<password>')) {
    throw new Error('MONGODB_URI is missing or still contains placeholder credentials.');
  }

  const isSrv = mongoUri.startsWith('mongodb+srv://');
  if (isSrv && process.platform === 'win32') {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  mongoose.set('strictQuery', true);
  const options = {
    dbName: resolveTargetDbName(mongoUri),
    serverSelectionTimeoutMS: 10000,
  };

  try {
    return await mongoose.connect(mongoUri, options);
  } catch (err) {
    if (isSrv && /querySrv/i.test(err.message || '')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      return await mongoose.connect(mongoUri, options);
    }

    const safeMessage = (err.message || 'Database connection error').replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, '[REDACTED_URI]');
    throw new Error(`MongoDB connection failed (${err.name || 'Error'}): ${safeMessage}`);
  }
};
