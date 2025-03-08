const Wallet = require("../models/wallet");
const Transaction = require("../models/transaction");
const mongoose = require("mongoose");
const { formatWalletResponse } = require("../payloads/walletPayload");

// Create a new wallet and an initial transaction
const createWallet = async ({ name, balance = 0 }) => {
  const parsedBalance = parseFloat(parseFloat(balance).toFixed(4));

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await Wallet.create([{ name, balance: parsedBalance }], { session });

    const transaction = await Transaction.create(
      [{
        walletId: wallet[0]._id,
        amount: parsedBalance,
        balance: parsedBalance,
        description: "Setup",
        type: "CREDIT",
        date: new Date(),
      }],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return formatWalletResponse(wallet[0], transaction[0]); // Call walletPayload for formatting
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw new Error(error.message);
  }
};

// Get wallet by ID
const getWalletById = async (walletId) => {
  const wallet = await Wallet.findById(walletId);
  if (!wallet) return null;
  return formatWalletResponse(wallet); // Format using walletPayload
};

module.exports = {
  createWallet,
  getWalletById,
};
