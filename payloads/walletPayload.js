// Format wallet response
const formatWalletResponse = (wallet, transaction = null) => {
  const response = {
    id: wallet._id,
    balance: wallet.balance,
    name: wallet.name,
    date: wallet.date,
  };

  if (transaction) {
    response.transactionId = transaction._id;
  }

  return response;
};

module.exports = { formatWalletResponse };