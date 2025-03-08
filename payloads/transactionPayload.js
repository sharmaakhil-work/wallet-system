// Format single transaction response
const formatTransactionResponse = (wallet, transaction) => {
  return {
    balance: wallet.balance,
    transactionId: transaction._id,
    amount: transaction.amount,
    description: transaction.description,
    type: transaction.type === 1 ? "CREDIT" : "DEBIT",
    date: transaction.date,
  };
};

// Format multiple transactions response
const formatTransactionsList = (transactions) => {
  return transactions.map(transaction => ({
    id: transaction._id,
    walletId: transaction.walletId,
    amount: transaction.amount,
    balance: transaction.balance,
    description: transaction.description,
    date: transaction.date,
    type: transaction.type === 1 ? "CREDIT" : "DEBIT"
  }));
};

module.exports = { formatTransactionResponse, formatTransactionsList };
