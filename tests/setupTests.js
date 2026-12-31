const path = require('path');
const mongoose = require('mongoose');
const { connectDB, closeDB } = require('../config/db');

// Each test file gets its own database.
beforeAll(async () => {
  const dbName = path.basename(expect.getState().testPath, '.test.js');
  await connectDB(process.env.TEST_MONGO_URI, { dbName });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await closeDB();
});
