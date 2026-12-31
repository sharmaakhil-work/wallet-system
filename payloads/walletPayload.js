const { fromPaise } = require('../utils/money');

// Format wallet response
const formatWalletResponse = (wallet, transaction = null) => {
  const response = {
    id: wallet._id,
    balance: fromPaise(wallet.balancePaise),
    name: wallet.name,
    date: wallet.date,
  };

  if (transaction) {
    response.transactionId = transaction._id;
  }

  return response;
};

module.exports = { formatWalletResponse };
