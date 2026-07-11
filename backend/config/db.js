import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/campus-events');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database connection failed: ${error.message}`);
    console.log('Continuing server execution... (fallback or in-memory emulation can be active)');
    // We don't exit process so that the app can run or developers can start Mongo later.
  }
};

export default connectDB;
