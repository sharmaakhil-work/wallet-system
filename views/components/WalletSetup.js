class WalletSetup {
  constructor(containerId, onSetupComplete) {
    this.container = document.getElementById(containerId);
    this.onSetupComplete = onSetupComplete;
    this.render();
    this.attachEventListeners();
  }

  render() {
    this.container.innerHTML = `
      <h3 class="mb-3">Set Up Your Wallet</h3>
      <form id="wallet-setup-form">
        <div class="mb-3">
          <label for="wallet-name" class="form-label">Wallet Name</label>
          <input type="text" class="form-control" id="wallet-name" required>
        </div>
        <div class="mb-3">
          <label for="initial-balance" class="form-label">Initial Balance (Optional)</label>
          <input type="number" class="form-control" id="initial-balance" step="0.0001" min="0" placeholder="0.0000">
          <div class="form-text">Balance can have up to 4 decimal places.</div>
        </div>
        <div class="d-grid">
          <button type="submit" class="btn btn-primary">Create Wallet</button>
        </div>
      </form>
      <div id="setup-error" class="alert alert-danger mt-3 d-none"></div>
    `;
  }

  attachEventListeners() {
    const form = document.getElementById('wallet-setup-form');
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Get form values
      const name = document.getElementById('wallet-name').value.trim();
      let balance = document.getElementById('initial-balance').value;
      
      // Set default balance to 0 if not provided
      balance = balance ? parseFloat(parseFloat(balance).toFixed(4)) : 0;
      
      try {
        const response = await setupWallet(name, balance);
        if (response && response.id) {
          // Call the callback with new wallet ID
          this.onSetupComplete(response.id);
        } else {
          this.showError('Failed to create wallet. Please try again.');
        }
      } catch (error) {
        this.showError(error.message || 'Failed to create wallet. Please try again.');
      }
    });
  }

  showError(message) {
    const errorElement = document.getElementById('setup-error');
    errorElement.textContent = message;
    errorElement.classList.remove('d-none');
  }
}
