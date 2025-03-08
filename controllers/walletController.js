const Wallet = require("../models/wallet");
const Transaction = require("../models/transaction");
const mongoose = require("mongoose");

// @desc    Setup a new wallet
// @route   POST /setup
// @access  Public
const setupWallet = async (req, res) => {
  const { name, balance = 0 } = req.body;

  // Ensure balance is handled with 4 decimal precision
  const parsedBalance = parseFloat(parseFloat(balance).toFixed(4));

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Create wallet
    const wallet = await Wallet.create(
      [{ name, balance: parsedBalance }],
      { session }
    );

    // Create initial transaction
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

    res.status(200).json({
      id: wallet[0]._id,
      balance: wallet[0].balance,
      transactionId: transaction[0]._id,
      name: wallet[0].name,
      date: wallet[0].date,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Wallet setup failed", error: error.message });
  }
};

// @desc    Get wallet details
// @route   GET /wallet/:id
// @access  Public
const getWallet = async (req, res) => {
  try {
    const wallet = await Wallet.findById(req.params.id);

    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found" });
    }

    res.status(200).json({
      id: wallet._id,
      balance: wallet.balance,
      name: wallet.name,
      date: wallet.date,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching wallet details", error: error.message });
  }
};

module.exports = {
  setupWallet,
  getWallet,
};