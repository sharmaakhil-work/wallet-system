const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');
const mongoose = require('mongoose');

// @desc    Setup a new wallet
// @route   POST /setup
// @access  Public
const setupWallet = async (req, res) => {
  const { balance, name } = req.body;
  if (balance === undefined || !name) {
    res.status(400);
    throw new Error('Please provide balance and name');
  }

  // Ensure balance is handled with 4 decimal precision
  const parsedBalance = parseFloat(parseFloat(balance).toFixed(4));
  
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Create wallet
    const wallet = await Wallet.create([{
      name,
      balance: parsedBalance,
    }], { session });

    // Create initial transaction
    const transaction = await Transaction.create([{
      walletId: wallet[0]._id,
      amount: parsedBalance,
      balance: parsedBalance,
      description: 'Setup',
      type: 'CREDIT',
      date: new Date(),
    }], { session });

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
    res.status(500);
    throw error;
  }
};

// @desc    Get wallet details
// @route   GET /wallet/:id
// @access  Public
const getWallet = async (req, res) => {
  const wallet = await Wallet.findById(req.params.id);

  if (!wallet) {
    res.status(404);
    throw new Error('Wallet not found');
  }

  res.status(200).json({
    id: wallet._id,
    balance: wallet.balance,
    name: wallet.name,
    date: wallet.date,
  });
};

module.exports = {
  setupWallet,
  getWallet,
};