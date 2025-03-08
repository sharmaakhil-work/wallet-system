const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const transactionController = require('../controllers/transactionController');
const walletParamValidator = require('../validators/walletParamValidator');
const transactionParamValidator = require('../validators/transactionParamValidator');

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

module.exports = router;