const Wallet = require("../models/wallet");
const Transaction = require("../models/transaction");
const mongoose = require("mongoose");
const { formatTransactionResponse, formatTransactionsList } = require("../payloads/transactionPayload");

// Process a credit/debit transaction
const processTransaction = async (walletId, { amount, description }) => {
  const parsedAmount = parseFloat(parseFloat(amount).toFixed(4));

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await Wallet.findById(walletId).session(session);
    if (!wallet) {
      await session.abortTransaction();
      session.endSession();
      return { error: true, status: 404, message: "Wallet not found" };
    }

    const newBalance = parseFloat((wallet.balance + parsedAmount).toFixed(4));

    if (parsedAmount < 0 && newBalance < 0) {
      await session.abortTransaction();
      session.endSession();
      return { error: true, status: 400, message: "Insufficient balance" };
    }

    wallet.balance = newBalance;
    await wallet.save({ session });

    const transaction = await Transaction.create(
      [{
        walletId,
        amount: Math.abs(parsedAmount),
        balance: newBalance,
        description,
        type: parsedAmount >= 0 ? 1 : -1,
        date: new Date(),
      }],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return formatTransactionResponse(wallet, transaction[0]);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    return { error: true, status: 500, message: "Transaction failed", details: error.message };
  }
};

// Get wallet transactions with pagination
const getWalletTransactions = async ({ walletId, skip = 0, limit = 10, sort_by = "date", sort_order = "desc" }) => {
  const wallet = await Wallet.findById(walletId);
  if (!wallet) return { error: true, status: 404, message: "Wallet not found" };

  const order = sort_order === "asc" ? 1 : -1

  // Get total number of transactions (for pagination)
  const totalRecords = await Transaction.countDocuments({ walletId });

  const transactions = await Transaction.find({ walletId })
    .sort({ [sort_by]: order })
    .skip(parseInt(skip))
    .limit(parseInt(limit));

  return {data: formatTransactionsList(transactions), totalRecords: totalRecords};
};

module.exports = {
  processTransaction,
  getWalletTransactions,
};
