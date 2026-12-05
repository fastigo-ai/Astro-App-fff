import 'dotenv/config';
import mongoose from 'mongoose';

type MongoDb = NonNullable<typeof mongoose.connection.db>;

export async function connectMongo(): Promise<MongoDb | null> {
  if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
    return mongoose.connection.db;
  }

  const uri = (process.env.DATABASE_URL || process.env.MONGODB_URI || '').trim();
  if (!uri || (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://'))) {
    console.warn('[MongoDB] ⚠️ No valid MongoDB DATABASE_URL/MONGODB_URI configured. Using local JSON store.');
    return null;
  }

  try {
    let dbName = 'astrobaby';
    try {
      const parsed = new URL(uri);
      const pathName = parsed.pathname.replace(/^\//, '').trim();
      if (pathName) dbName = pathName;
    } catch {}

    await mongoose.connect(uri, {
      dbName,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    });

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Mongoose connected without an active db handle');
    }

    await db.command({ ping: 1 });
    console.log(`[MongoDB/Mongoose] ✅ Connected to database: "${db.databaseName}"`);
    return db;
  } catch (err: any) {
    console.warn(
      `[MongoDB/Mongoose] ⚠️ Connection failed (${err?.message || err}). Falling back to local JSON store.`
    );
    return null;
  }
}

export function getMongoDb(): MongoDb | null {
  return mongoose.connection.readyState === 1 && mongoose.connection.db
    ? mongoose.connection.db
    : null;
}

export function isMongoConnected(): boolean {
  return mongoose.connection.readyState === 1 && Boolean(mongoose.connection.db);
}

export { mongoose };

export async function closeMongo(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    try {
      await mongoose.disconnect();
    } catch {}
  }
}
