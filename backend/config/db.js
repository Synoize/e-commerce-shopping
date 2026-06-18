import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error('MONGO_URI environment variable is not defined');
    }

    const connection = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
      maxPoolSize: 20,
      minPoolSize: 5,
    });

    console.log(`
-------------------------------------
🚀 Database Connected Successfully
🌐 Host      : ${connection.connection.host}
📂 Database  : ${connection.connection.name}
-------------------------------------
    `);

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB connection lost');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB runtime error:', err.message);
    });

  } catch (error) {
    console.error(`
-------------------------------------
❌ Database Connection Failed
📄 Reason: ${error.message}
-------------------------------------
    `);

    process.exit(1);
  }
};

export default connectDB;