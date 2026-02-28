const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-interview-platform';
    
    console.log('Attempting to connect to MongoDB...');
    console.log(`Connection String: ${mongoURI}`);
    
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('❌ MongoDB connection failed!');
    console.error(`Error: ${error.message}`);
    console.error('\n🔧 Troubleshooting:');
    console.error('1. Make sure MongoDB is running (MongoDB Compass or mongod)');
    console.error('2. Check if MongoDB is listening on localhost:27017');
    console.error('3. Verify MONGODB_URI in .env file\n');
    
    // Retry connection after 5 seconds instead of killing process
    console.log('⏳ Will retry connection in 5 seconds...');
    setTimeout(() => {
      console.log('🔄 Retrying MongoDB connection...');
      connectDB();
    }, 5000);
    
    throw error;
  }
};

module.exports = connectDB;
