const { fromPaise } = require('../utils/money');

const typeName = (type) => (type === 1 ? 'CREDIT' : 'DEBIT');

// Format single transaction response
const formatTransactionResponse = (transaction) => ({
  balance: fromPaise(transaction.balancePaise),
  transactionId: transaction._id,
  amount: fromPaise(transaction.amountPaise),
  description: transaction.description,
  type: typeName(transaction.type),
  date: transaction.date,
});

// Format multiple transactions response
const formatTransactionsList = (transactions) =>
  transactions.map((transaction) => ({
    id: transaction._id,
    walletId: transaction.walletId,
    amount: fromPaise(transaction.amountPaise),
    balance: fromPaise(transaction.balancePaise),
    description: transaction.description,
    date: transaction.date,
    type: typeName(transaction.type),
  }));

module.exports = { formatTransactionResponse, formatTransactionsList };
