const mongoose = require('mongoose');
const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');
const HttpError = require('../utils/httpError');
const { formatTransactionResponse, formatTransactionsList } = require('../payloads/transactionPayload');

const TXN_OPTIONS = { readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } };
const DUPLICATE_KEY = 11000;

// Returns the transaction already recorded under this key, or null.
// Reusing a key for a different request is a client bug, so it is refused.
const findReplay = async ({ walletId, amountPaise, description, idempotencyKey }, session = null) => {
  if (!idempotencyKey) return null;

  const existing = await Transaction.findOne({ walletId, idempotencyKey }).session(session);
  if (!existing) return null;

  const sameRequest =
    existing.type * existing.amountPaise === amountPaise && existing.description === description;
  if (!sameRequest) {
    throw new HttpError(422, 'Idempotency key was already used for a different transaction');
  }
  return existing;
};

// The balance check lives in the update filter, so the check and the write are one operation.
const moveBalance = async (walletId, amountPaise, session) => {
  const allowed = amountPaise < 0
    ? { $gte: -amountPaise }
    : { $lte: Number.MAX_SAFE_INTEGER - amountPaise };

  const wallet = await Wallet.findOneAndUpdate(
    { _id: walletId, balancePaise: allowed },
    { $inc: { balancePaise: amountPaise } },
    { returnDocument: 'after', session }
  );
  if (wallet) return wallet;

  if (!(await Wallet.exists({ _id: walletId }).session(session))) {
    throw new HttpError(404, 'Wallet not found');
  }
  throw new HttpError(400, amountPaise < 0 ? 'Insufficient balance' : 'Balance limit exceeded');
};

// Credits (positive) or debits (negative) a wallet.
const processTransaction = async (request) => {
  const { walletId, amountPaise, description, idempotencyKey } = request;
  const session = await mongoose.startSession();

  try {
    // withTransaction reruns the callback when two writers collide on the wallet,
    // so the loser sees the winner's balance and idempotency key.
    return await session.withTransaction(async () => {
      const replay = await findReplay(request, session);
      if (replay) return { replayed: true, data: formatTransactionResponse(replay) };

      const wallet = await moveBalance(walletId, amountPaise, session);
      const [transaction] = await Transaction.create([{
        walletId,
        amountPaise: Math.abs(amountPaise),
        balancePaise: wallet.balancePaise,
        description,
        type: amountPaise > 0 ? 1 : -1,
        idempotencyKey,
      }], { session });

      return { replayed: false, data: formatTransactionResponse(transaction) };
    }, TXN_OPTIONS);
  } catch (error) {
    // Backstop: the unique index caught a duplicate that the lookup above missed.
    if (error.code === DUPLICATE_KEY) {
      const replay = await findReplay(request);
      if (replay) return { replayed: true, data: formatTransactionResponse(replay) };
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

const SORT_FIELDS = { date: 'date', amount: 'amountPaise' };

const getWalletTransactions = async ({ walletId, skip, limit, sortBy, sortOrder }) => {
  if (!(await Wallet.exists({ _id: walletId }))) throw new HttpError(404, 'Wallet not found');

  const order = sortOrder === 'asc' ? 1 : -1;
  const [totalRecords, transactions] = await Promise.all([
    Transaction.countDocuments({ walletId }),
    // _id breaks ties, so rows never repeat or go missing between pages.
    Transaction.find({ walletId })
      .sort({ [SORT_FIELDS[sortBy]]: order, _id: order })
      .skip(skip)
      .limit(limit),
  ]);

  return { data: formatTransactionsList(transactions), totalRecords };
};

module.exports = { processTransaction, getWalletTransactions };
