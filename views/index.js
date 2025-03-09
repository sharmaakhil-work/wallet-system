document.addEventListener('DOMContentLoaded', () => {
  const walletId = localStorage.getItem('walletId');

  const walletSetupContainer = document.getElementById('wallet-setup-container');
  const walletDisplayContainer = document.getElementById('wallet-display-container');
  const transactionFormContainer = document.getElementById('transaction-form-container');

  if (walletId) {
    // Hide setup form, show wallet and transactions
    walletSetupContainer.classList.add('d-none');
    walletDisplayContainer.classList.remove('d-none');
    transactionFormContainer.classList.remove('d-none');

    // Initialize components
    new WalletDisplay('wallet-display', walletId);
    new TransactionForm('transaction-form-body', walletId, () => {
      document.querySelector('#wallet-display').innerHTML = '';
      new WalletDisplay('wallet-display', walletId);
    });

  } else {
    // Show setup form if no wallet exists
    new WalletSetup('wallet-setup', (newWalletId) => {
      localStorage.setItem('walletId', newWalletId);
      window.location.reload();
    });
  }
});
