const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      maxPoolSize: 50, //Allows 50 concurrent db connections 
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Function to close the DB connection (needed for Jest cleanup)
const closeDB = async () => {
  await mongoose.connection.close();
  console.log("MongoDB Disconnected");
};

module.exports = { connectDB, closeDB };