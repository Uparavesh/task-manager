const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/project_management', {
      serverSelectionTimeoutMS: 2000 // Timeout in 2 seconds if MongoDB is offline
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    process.env.DB_FALLBACK = 'false';
  } catch (error) {
    console.warn(`\n⚠️  MongoDB Connection Failed: ${error.message}`);
    console.warn(`👉 Local MongoDB is not running on 127.0.0.1:27017.`);
    console.warn(`🚀 FALLBACK: Activating local JSON-file database (backend/data/db.json) for zero-setup execution!\n`);
    process.env.DB_FALLBACK = 'true';
  }
};

module.exports = connectDB;

