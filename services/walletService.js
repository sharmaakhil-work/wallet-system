const mongoose = require('mongoose');
const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');
const HttpError = require('../utils/httpError');
const { formatWalletResponse } = require('../payloads/walletPayload');

// Creates a wallet and records its opening balance as the first transaction.
const createWallet = async ({ name, balancePaise }) => {
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(async () => {
      const [wallet] = await Wallet.create([{ name, balancePaise }], { session });
      const [transaction] = await Transaction.create([{
        walletId: wallet._id,
        amountPaise: balancePaise,
        balancePaise,
        description: 'Setup',
        type: 1,
      }], { session });

      return formatWalletResponse(wallet, transaction);
    });
  } finally {
    await session.endSession();
  }
};

const getWalletById = async (walletId) => {
  const wallet = await Wallet.findById(walletId);
  if (!wallet) throw new HttpError(404, 'Wallet not found');
  return formatWalletResponse(wallet);
};

module.exports = { createWallet, getWalletById };
