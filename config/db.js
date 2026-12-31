const mongoose = require('mongoose');
const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');

const connectDB = async (uri = process.env.MONGO_URI, options = {}) => {
  const conn = await mongoose.connect(uri, { maxPoolSize: 50, ...options });

  // Wait for the indexes: the unique idempotency index must exist before the first request.
  await Promise.all([Wallet.init(), Transaction.init()]);
  return conn;
};

const closeDB = () => mongoose.connection.close();

module.exports = { connectDB, closeDB };
