class TransactionTable {
  constructor(containerId, walletId) {
    this.container = document.getElementById(containerId);
    this.walletId = walletId;
    this.currentPage = 1;
    this.pageSize = 10;
    this.totalTransactions = 0;
    this.sortField = 'date';
    this.sortDirection = 'desc';
    this.transactions = [];
    
    this.render();
    this.loadTransactions();
  }

  async loadTransactions() {
    try {
      this.showLoading();
      
      const skip = (this.currentPage - 1) * this.pageSize;
      const transactions = await getTransactions(
        this.walletId, 
        skip, 
        this.pageSize
      );
      
      this.transactions = transactions;
      this.renderTable();
      
      // Load total count for pagination (this would ideally come from the API)
      // For now, assuming we'll only paginate what we have
      this.totalTransactions = Math.max(this.transactions.length, this.totalTransactions);
      this.renderPagination();
    } catch (error) {
      this.showError(error.message || 'Failed to load transactions.');
    }
  }

  render() {
    this.container.innerHTML = `
      <div class="table-responsive">
        <table class="table table-striped table-hover">
          <thead>
            <tr>
              <th scope="col">Date 
                <button class="btn btn-sm sort-btn" data-field="date">
                  <i class="bi bi-arrow-down-up"></i>
                </button>
              </th>
              <th scope="col">Type</th>
              <th scope="col">Description</th>
              <th scope="col">Amount 
                <button class="btn btn-sm sort-btn" data-field="amount">
                  <i class="bi bi-arrow-down-up"></i>
                </button>
              </th>
              <th scope="col">Balance</th>
            </tr>
          </thead>
          <tbody id="transactions-tbody">
            <tr>
              <td colspan="5" class="text-center">Loading transactions...</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div id="pagination-container" class="d-flex justify-content-between align-items-center mt-3">
        <!-- Pagination will be rendered here -->
      </div>
    `;

    // Attach sort event listeners
    const sortButtons = this.container.querySelectorAll('.sort-btn');
    sortButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const field = btn.getAttribute('data-field');
        this.handleSort(field);
      });
    });
  }

  showLoading() {
    const tbody = document.getElementById('transactions-tbody');
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center">
            <div class="spinner-border spinner-border-sm text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            Loading transactions...
          </td>
        </tr>
      `;
    }
  }

  renderTable() {
    const tbody = document.getElementById('transactions-tbody');
    
    if (this.transactions.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center">No transactions found.</td>
        </tr>
      `;
      return;
    }

    // Sort transactions if needed
    this.sortTransactions();
    
    const rows = this.transactions.map(transaction => {
      const date = new Date(transaction.date);
      const formattedDate = formatDate(date);
      const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const isCredit = transaction.type === 'CREDIT';
      const amountClass = isCredit ? 'text-success' : 'text-danger';
      const amountSign = isCredit ? '+' : ''; // Debit already has a negative sign
      
      return `
        <tr>
          <td>
            <div>${formattedDate}</div>
            <small class="text-muted">${formattedTime}</small>
          </td>
          <td>
            <span class="badge ${isCredit ? 'bg-success' : 'bg-danger'}">${transaction.type}</span>
          </td>
          <td>${transaction.description || 'N/A'}</td>
          <td class="${amountClass}">${amountSign}${formatCurrency(transaction.amount)}</td>
          <td>${formatCurrency(transaction.balance)}</td>
        </tr>
      `;
    }).join('');
    
    tbody.innerHTML = rows;
  }

  renderPagination() {
    const paginationContainer = document.getElementById('pagination-container');
    const totalPages = Math.ceil(this.totalTransactions / this.pageSize);
    
    if (totalPages <= 1 && this.transactions.length < this.pageSize) {
      paginationContainer.innerHTML = `
        <div>
          <span class="text-muted">Showing ${this.transactions.length} transactions</span>
        </div>
      `;
      return;
    }
    
    const startItem = (this.currentPage - 1) * this.pageSize + 1;
    const endItem = Math.min(startItem + this.transactions.length - 1, this.totalTransactions);
    
    paginationContainer.innerHTML = `
      <div>
        <span class="text-muted">Showing ${startItem}-${endItem} of ${this.totalTransactions} transactions</span>
      </div>
      <div>
        <button id="prev-page" class="btn btn-sm btn-outline-primary ${this.currentPage === 1 ? 'disabled' : ''}">
          <i class="bi bi-chevron-left"></i> Previous
        </button>
        <span class="mx-2">Page ${this.currentPage}</span>
        <button id="next-page" class="btn btn-sm btn-outline-primary ${endItem >= this.totalTransactions ? 'disabled' : ''}">
          Next <i class="bi bi-chevron-right"></i>
        </button>
      </div>
    `;
    
    // Attach pagination event listeners
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    
    if (prevBtn && !prevBtn.classList.contains('disabled')) {
      prevBtn.addEventListener('click', () => {
        if (this.currentPage > 1) {
          this.currentPage--;
          this.loadTransactions();
        }
      });
    }
    
    if (nextBtn && !nextBtn.classList.contains('disabled')) {
      nextBtn.addEventListener('click', () => {
        if (endItem < this.totalTransactions) {
          this.currentPage++;
          this.loadTransactions();
        }
      });
    }
  }

  handleSort(field) {
    if (this.sortField === field) {
      // Toggle direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    
    // Re-render the table with the new sort
    this.renderTable();
    
    // Update sort button icons
    const sortButtons = this.container.querySelectorAll('.sort-btn');
    sortButtons.forEach(btn => {
      const btnField = btn.getAttribute('data-field');
      const icon = btn.querySelector('i');
      
      if (btnField === this.sortField) {
        icon.className = this.sortDirection === 'asc' 
          ? 'bi bi-arrow-up' 
          : 'bi bi-arrow-down';
      } else {
        icon.className = 'bi bi-arrow-down-up';
      }
    });
  }

  sortTransactions() {
    this.transactions.sort((a, b) => {
      let valueA, valueB;
      
      if (this.sortField === 'date') {
        valueA = new Date(a.date).getTime();
        valueB = new Date(b.date).getTime();
      } else if (this.sortField === 'amount') {
        valueA = a.amount;
        valueB = b.amount;
      } else {
        return 0;
      }
      
      const direction = this.sortDirection === 'asc' ? 1 : -1;
      return (valueA - valueB) * direction;
    });
  }

  showError(message) {
    const tbody = document.getElementById('transactions-tbody');
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5">
            <div class="alert alert-danger" role="alert">
              ${message}
            </div>
          </td>
        </tr>
      `;
    }
  }
}
