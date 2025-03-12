const transactionService = require("../services/transactionService");
const { validationResult } = require("express-validator");

// @desc    Credit/Debit amount to/from wallet
// @route   POST /transact/:walletId
// @access  Public
const transact = async (req, res) => {
  // Validate request payload
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const transactionData = await transactionService.processTransaction(req.params.walletId, req.body);
    if (transactionData.error) {
      return res.status(transactionData.status).json({ message: transactionData.message });
    }
    res.status(201).json(transactionData);
  } catch (error) {
    res.status(500).json({ message: "Transaction failed", error: error.message });
  }
};

// @desc    Get transactions for a wallet
// @route   GET /transactions?walletId=x&skip=y&limit=z
// @access  Public
const getTransactions = async (req, res) => {
  try {
    const transactionData = await transactionService.getWalletTransactions(req.query);
    if (transactionData.error) {
      return res.status(transactionData.status).json({ message: transactionData.message });
    }
    res.status(200).json(transactionData);
  } catch (error) {
    res.status(500).json({ message: "Error fetching transactions", error: error.message });
  }
};

module.exports = {
  transact,
  getTransactions,
};