const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  walletId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wallet',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    get: (v) => parseFloat(v.toFixed(4)),
    set: (v) => parseFloat(parseFloat(v).toFixed(4)),
  },
  balance: {
    type: Number,
    required: true,
    get: (v) => parseFloat(v.toFixed(4)),
    set: (v) => parseFloat(parseFloat(v).toFixed(4)),
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['CREDIT', 'DEBIT'],
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
  toJSON: { getters: true },
  toObject: { getters: true },
});

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;