const mongoose = require('mongoose');

const paise = {
  type: Number,
  required: true,
  min: 0,
  validate: { validator: Number.isSafeInteger, message: '{PATH} must be whole paise' },
};

const transactionSchema = new mongoose.Schema({
  walletId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wallet',
    required: true,
  },
  // Always positive; `type` carries the direction.
  amountPaise: paise,
  // Wallet balance right after this transaction.
  balancePaise: paise,
  description: {
    type: String,
    trim: true,
    default: '',
  },
  type: {
    type: Number,
    enum: [1, -1],
    required: true,
  },
  idempotencyKey: String,
  date: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

// One key can move money once per wallet. Partial, because the key is optional.
transactionSchema.index(
  { walletId: 1, idempotencyKey: 1 },
  { unique: true, partialFilterExpression: { idempotencyKey: { $type: 'string' } } }
);
transactionSchema.index({ walletId: 1, date: -1, _id: -1 });
transactionSchema.index({ walletId: 1, amountPaise: -1, _id: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
