const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sentinel-ai';
    console.log(`Connecting to MongoDB at: ${mongoURI}`);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000 // Timeout after 5s instead of hanging
    });
    console.log('MongoDB Connected successfully.');
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}`);
    console.log('Running in fallback memory mode. DB operations will be held in server memory.');
  }
};

module.exports = connectDB;
