document.addEventListener('DOMContentLoaded', () => {
  const walletId = localStorage.getItem('walletId');

  if (!walletId) {
    // Redirect if no wallet is found
    window.location.href = 'index.html';
    return;
  }

  // Initialize components
  new WalletDisplay('wallet-display', walletId);
  new TransactionTable('transaction-table', walletId);
  new ExportCSV('export-csv-container', walletId);
});
