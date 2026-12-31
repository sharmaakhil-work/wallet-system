const transactionService = require('../services/transactionService');
const { toPaise } = require('../utils/money');

// @desc    Credit/Debit amount to/from wallet
// @route   POST /transact/:walletId
// @header  Idempotency-Key (optional): a retry with the same key never moves money twice
// @access  Public
const transact = async (req, res, next) => {
  try {
    const { replayed, data } = await transactionService.processTransaction({
      walletId: req.params.walletId,
      amountPaise: toPaise(req.body.amount),
      description: req.body.description ?? '',
      idempotencyKey: req.get('Idempotency-Key'),
    });

    if (replayed) res.set('Idempotent-Replayed', 'true');
    res.status(201).json(data);
  } catch (error) {
    next(error);
  }
};

// @desc    Get transactions for a wallet
// @route   GET /transactions?walletId=x&skip=y&limit=z&sort_by=date&sort_order=desc
// @access  Public
const getTransactions = async (req, res, next) => {
  try {
    const { walletId, skip = 0, limit = 10, sort_by = 'date', sort_order = 'desc' } = req.query;
    res.status(200).json(await transactionService.getWalletTransactions({
      walletId,
      skip: Number(skip),
      limit: Number(limit),
      sortBy: sort_by,
      sortOrder: sort_order,
    }));
  } catch (error) {
    next(error);
  }
};

module.exports = { transact, getTransactions };
