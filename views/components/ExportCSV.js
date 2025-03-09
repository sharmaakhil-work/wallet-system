class ExportCSV {
  constructor(containerId, walletId) {
    this.container = document.getElementById(containerId);
    this.walletId = walletId;
    this.render();
    this.attachEventListeners();
  }

  render() {
    this.container.innerHTML = `
      <button id="export-csv-btn" class="btn btn-outline-success mb-3">
        <i class="bi bi-download"></i> Export All Transactions as CSV
      </button>
      <div id="export-status" class="alert d-none"></div>
    `;
  }

  attachEventListeners() {
    const exportBtn = document.getElementById('export-csv-btn');
    
    exportBtn.addEventListener('click', async () => {
      try {
        exportBtn.disabled = true;
        exportBtn.innerHTML = `
          <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          Generating CSV...
        `;
        
        // Get all transactions - we'll need to fetch all pages
        const allTransactions = await this.fetchAllTransactions();
        
        if (allTransactions.length === 0) {
          this.showStatus('No transactions to export.', 'warning');
          return;
        }
        
        // Generate and download CSV
        this.generateAndDownloadCSV(allTransactions);
        this.showStatus('CSV file downloaded successfully!', 'success');
      } catch (error) {
        this.showStatus('Failed to export transactions: ' + (error.message || 'Unknown error'), 'danger');
      } finally {
        exportBtn.disabled = false;
        exportBtn.innerHTML = `<i class="bi bi-download"></i> Export All Transactions as CSV`;
      }
    });
  }

  async fetchAllTransactions() {
    // In a real implementation, you might need to fetch multiple pages
    // This is a simplified version that fetches a large limit
    try {
      return await getTransactions(this.walletId, 0, 1000);
    } catch (error) {
      throw new Error('Failed to fetch transactions: ' + error.message);
    }
  }

  generateAndDownloadCSV(transactions) {
    // Define CSV headers
    const headers = ['Transaction ID', 'Date', 'Time', 'Type', 'Description', 'Amount', 'Balance'];
    
    // Map transactions to CSV rows
    const rows = transactions.map(t => {
      const date = new Date(t.date);
      return [
        t.id,
        date.toLocaleDateString(),
        date.toLocaleTimeString(),
        t.type,
        t.description || '',
        t.amount.toFixed(4),
        t.balance.toFixed(4)
      ];
    });
    
    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    // Create a blob and download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Set up download link
    link.setAttribute('href', url);
    link.setAttribute('download', `wallet_transactions_${this.walletId}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    // Add to document, click to download, and clean up
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  showStatus(message, type) {
    const statusElement = document.getElementById('export-status');
    statusElement.textContent = message;
    statusElement.className = `alert alert-${type}`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      statusElement.classList.add('d-none');
    }, 5000);
  }
}
