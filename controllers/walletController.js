const walletService = require("../services/walletService");
const { validationResult } = require("express-validator");

// @desc    Setup a new wallet
// @route   POST /setup
// @access  Public
const setupWallet = async (req, res) => {
  // Validate request payload
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  //Calling the service for execution of business logic
  try {
    const walletData = await walletService.createWallet(req.body);
    res.status(200).json(walletData);
  } catch (error) {
    res.status(500).json({ message: "Wallet setup failed", error: error.message });
  }
};

// @desc    Get wallet details
// @route   GET /wallet/:id
// @access  Public
const getWallet = async (req, res) => {
  try {
    const wallet = await walletService.getWalletById(req.params.id);
    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found" });
    }
    res.status(200).json(wallet);
  } catch (error) {
    res.status(500).json({ message: "Error fetching wallet details", error: error.message });
  }
};

module.exports = {
  setupWallet,
  getWallet,
};