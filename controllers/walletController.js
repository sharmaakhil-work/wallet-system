const walletService = require('../services/walletService');
const { toPaise } = require('../utils/money');

// @desc    Setup a new wallet
// @route   POST /setup
// @access  Public
const setupWallet = async (req, res, next) => {
  try {
    const { name, balance = 0 } = req.body;
    res.status(201).json(await walletService.createWallet({ name, balancePaise: toPaise(balance) }));
  } catch (error) {
    next(error);
  }
};

// @desc    Get wallet details
// @route   GET /wallet/:id
// @access  Public
const getWallet = async (req, res, next) => {
  try {
    res.status(200).json(await walletService.getWalletById(req.params.id));
  } catch (error) {
    next(error);
  }
};

module.exports = { setupWallet, getWallet };
