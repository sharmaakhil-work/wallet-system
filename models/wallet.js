const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Wallet name is required'],
    trim: true,
  },
  balance: {
    type: Number,
    required: [true, 'Balance is required'],
    default: 0,
    get: (v) => parseFloat(v.toFixed(4)),
    set: (v) => parseFloat(parseFloat(v).toFixed(4)),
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

// Make sure balance always has 4 decimal places precision
walletSchema.methods.setBalance = function(value) {
  this.balance = parseFloat(parseFloat(value).toFixed(4));
  return this.balance;
};

const Wallet = mongoose.model('Wallet', walletSchema);

module.exports = Wallet;