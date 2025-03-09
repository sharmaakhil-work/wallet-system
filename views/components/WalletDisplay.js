class WalletDisplay {
  constructor(containerId, walletId) {
    this.container = document.getElementById(containerId);
    this.walletId = walletId;
    this.loadWallet();
  }

  async loadWallet() {
    try {
      this.showLoading();
      const wallet = await getWallet(this.walletId);
      this.render(wallet);
    } catch (error) {
      this.showError(error.message || 'Failed to load wallet details.');
    }
  }

  showLoading() {
    this.container.innerHTML = `
      <div class="text-center">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
      </div>
    `;
  }

  render(wallet) {
    // Format the date nicely
    const createdDate = new Date(wallet.date);
    const formattedDate = formatDate(createdDate);
    
    // Format the balance to 4 decimal places
    const formattedBalance = formatCurrency(wallet.balance);

    this.container.innerHTML = `
      <div class="row align-items-center">
        <div class="col-md-6">
          <h2>${wallet.name}</h2>
          <p class="text-muted mb-0">Created on ${formattedDate}</p>
          <p class="text-muted">Wallet ID: ${wallet.id}</p>
        </div>
        <div class="col-md-6 text-md-end">
          <h3 class="mb-0">Balance</h3>
          <h2 class="text-primary">${formattedBalance}</h2>
        </div>
      </div>
    `;
  }

  showError(message) {
    this.container.innerHTML = `
      <div class="alert alert-danger" role="alert">
        ${message}
        <button type="button" class="btn btn-outline-danger btn-sm ms-3" onclick="localStorage.removeItem('walletId'); window.location.reload();">Reset Wallet</button>
      </div>
    `;
  }
}
