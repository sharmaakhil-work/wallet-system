const Wallet = require("../models/wallet");
const Transaction = require("../models/transaction");
const mongoose = require("mongoose");

// @desc    Credit/Debit amount to/from wallet
// @route   POST /transact/:walletId
// @access  Public
const transact = async (req, res) => {
  const { walletId } = req.params;
  const { amount, description } = req.body;

  // Ensure amount is handled with 4 decimal precision
  const parsedAmount = parseFloat(parseFloat(amount).toFixed(4));

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Find wallet with a lock for update
    const wallet = await Wallet.findById(walletId).session(session);

    if (!wallet) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Wallet not found" });
    }

    // Calculate new balance
    const newBalance = parseFloat((wallet.balance + parsedAmount).toFixed(4));

    // Check if there's enough balance for debit
    if (parsedAmount < 0 && newBalance < 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Update wallet
    wallet.balance = newBalance;
    await wallet.save({ session });

    // Create transaction
    const transaction = await Transaction.create(
      [{
        walletId,
        amount: parsedAmount,
        balance: newBalance,
        description,
        type: parsedAmount >= 0 ? "CREDIT" : "DEBIT",
        date: new Date(),
      }],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      balance: newBalance,
      transactionId: transaction[0]._id,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Transaction failed", error: error.message });
  }
};

// @desc    Get transactions for a wallet
// @route   GET /transactions?walletId=x&skip=y&limit=z
// @access  Public
const getTransactions = async (req, res) => {
  try {
    const { walletId, skip = 0, limit = 10 } = req.query;

    const wallet = await Wallet.findById(walletId);
    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found" });
    }

    const transactions = await Transaction.find({ walletId })
      .sort({ date: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));

    const formattedTransactions = transactions.map(transaction => ({
      id: transaction._id,
      walletId: transaction.walletId,
      amount: transaction.amount,
      balance: transaction.balance,
      description: transaction.description,
      date: transaction.date,
      type: transaction.type,
    }));

    res.status(200).json(formattedTransactions);
  } catch (error) {
    res.status(500).json({ message: "Error fetching transactions", error: error.message });
  }
};

module.exports = {
  transact,
  getTransactions,
};