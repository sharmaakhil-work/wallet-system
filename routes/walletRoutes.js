const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const transactionController = require('../controllers/transactionController');
const walletParamValidator = require('../validators/walletParamValidator');
const transactionParamValidator = require('../validators/transactionParamValidator');
const walletRateLimiter = require("../middlewares/rateLimiter");

// Wallet routes
router.post(
  '/setup',
  walletParamValidator.validateSetupWallet,
  walletParamValidator.handleValidationErrors,
  walletController.setupWallet
);

router.get(
  '/wallet/:id',
  walletParamValidator.validateGetWallet,
  walletParamValidator.handleValidationErrors,
  walletController.getWallet
);

// Transaction routes
router.post(
  '/transact/:walletId',
  walletRateLimiter,
  transactionParamValidator.validateTransact,
  transactionParamValidator.handleValidationErrors,
  transactionController.transact
);

router.get(
  '/transactions',
  transactionParamValidator.validateGetTransactions,
  transactionParamValidator.handleValidationErrors,
  transactionController.getTransactions
);

router.get("/home", (req, res) => {
  res.sendFile("views/index.html", { root: "./" });
})

router.get("/transaction-history", (req, res) => {
  res.sendFile("views/transactions.html", { root: "./" });
})

module.exports = router;