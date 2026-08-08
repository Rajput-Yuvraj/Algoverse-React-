const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
    if (isConnected || mongoose.connection.readyState >= 1) {
        isConnected = true;
        return;
    }

    try {
        const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/algoverse';
        console.log('Attempting MongoDB connection...');
        const conn = await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 10000,
        });
        isConnected = true;
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        if (require.main === module) {
            process.exit(1);
        } else {
            throw error;
        }
    }
};

module.exports = connectDB;
