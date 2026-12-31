class TransactionForm {
  constructor(containerId, walletId, onTransactionComplete) {
    this.container = document.getElementById(containerId);
    this.walletId = walletId;
    this.onTransactionComplete = onTransactionComplete;
    this.renewKey();
    this.render();
    this.attachEventListeners();
  }

  // One key per transaction the user means to make. Pressing submit again after a
  // timeout reuses it; changing the form or succeeding starts a new one.
  renewKey() {
    this.idempotencyKey = crypto.randomUUID();
  }

  render() {
    this.container.innerHTML = `
      <form id="transaction-form">
        <div class="mb-3">
          <label for="transaction-amount" class="form-label">Amount</label>
          <input type="number" class="form-control" id="transaction-amount" step="0.01" required min="0.01">
          <div class="form-text">In rupees, up to 2 decimal places.</div>
        </div>
        <div class="mb-3">
          <label for="transaction-description" class="form-label">Description</label>
          <input type="text" class="form-control" id="transaction-description" maxlength="200">
        </div>
        <div class="mb-3">
          <label class="form-label d-block">Transaction Type</label>
          <div class="btn-group" role="group">
            <input type="radio" class="btn-check" name="transaction-type" id="credit-type" value="credit" checked>
            <label class="btn btn-outline-success" for="credit-type">Credit</label>
            
            <input type="radio" class="btn-check" name="transaction-type" id="debit-type" value="debit">
            <label class="btn btn-outline-danger" for="debit-type">Debit</label>
          </div>
        </div>
        <div class="d-grid">
          <button type="submit" class="btn btn-primary" id="transaction-submit">Make Transaction</button>
        </div>
      </form>
      <div id="transaction-status" class="mt-3 d-none"></div>
    `;
  }

  attachEventListeners() {
    const form = document.getElementById('transaction-form');
    
    form.addEventListener('input', () => this.renewKey());

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = document.getElementById('transaction-submit');
      submitBtn.disabled = true;
      
      // Get form values
      const amountInput = document.getElementById('transaction-amount');
      const description = document.getElementById('transaction-description').value.trim();
      const transactionType = document.querySelector('input[name="transaction-type"]:checked').value;
      
      // Get the amount and adjust sign based on transaction type
      let amount = Number(amountInput.value);
      if (transactionType === 'debit') {
        amount = -amount;
      }
      
      try {
        const response = await transact(this.walletId, amount, description, this.idempotencyKey);
        if (response && response.balance !== undefined) {
          this.showSuccess(`Transaction successful! New balance: ${formatCurrency(response.balance)}`);
          // Reset form
          form.reset();
          this.renewKey();
          
          // Call callback to update wallet display
          if (this.onTransactionComplete) {
            this.onTransactionComplete();
          }
        } else {
          this.showError('Transaction failed. Please try again.');
        }
      } catch (error) {
        this.showError(error.message || 'Transaction failed. Please try again.');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  showSuccess(message) {
    const statusElement = document.getElementById('transaction-status');
    statusElement.textContent = message;
    statusElement.className = 'alert alert-success mt-3';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      statusElement.classList.add('d-none');
    }, 5000);
  }

  showError(message) {
    const statusElement = document.getElementById('transaction-status');
    statusElement.textContent = message;
    statusElement.className = 'alert alert-danger mt-3';
  }
}
