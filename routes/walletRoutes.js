const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const transactionController = require('../controllers/transactionController');

// Wallet routes
router.post('/setup', walletController.setupWallet);
router.get('/wallet/:id', walletController.getWallet);

// Transaction routes
router.post('/transact/:walletId', transactionController.transact);
router.get('/transactions', transactionController.getTransactions);

module.exports = router;