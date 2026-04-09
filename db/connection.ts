import mongoose, { Connection } from 'mongoose';

let cachedConnection: Connection | null = null;

export async function connectToDatabase(): Promise<Connection> {
  if (cachedConnection) {
    console.log('✅ Using cached database connection');
    return cachedConnection;
  }

  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  const databaseName = process.env.DATABASE_NAME || 'billeterie';

  try {
    const conn = await mongoose.connect(`${mongoUri}/${databaseName}`, {
      retryWrites: true,
      w: 'majority',
    });

    cachedConnection = conn.connection;
    console.log('✅ Connected to MongoDB:', mongoUri);
    return cachedConnection;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    throw error;
  }
}

export async function disconnectFromDatabase(): Promise<void> {
  if (cachedConnection) {
    await mongoose.disconnect();
    cachedConnection = null;
    console.log('✅ Disconnected from MongoDB');
  }
}
