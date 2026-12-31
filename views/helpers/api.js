/**
 * API service for the Wallet System
 * Handles all communication with the backend API
 */

// API endpoint constants
const API_BASE_URL = ''; // Same domain, empty base URL
const API_ENDPOINTS = {
  SETUP: '/setup',
  TRANSACT: '/transact',
  TRANSACTIONS: '/transactions',
  WALLET: '/wallet'
};

/**
 * Initialize a new wallet
 * @param {string} name - Wallet name
 * @param {number} balance - Initial balance (optional)
 * @returns {Promise} - Promise with the wallet data
 */
async function setupWallet(name, balance = 0) {
  try {
    const response = await fetch(API_ENDPOINTS.SETUP, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        balance
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || errorData.errors?.[0]?.msg || `Error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Setup wallet error:', error);
    throw error;
  }
}

/**
 * Perform a transaction on a wallet
 * @param {string} walletId - Wallet ID
 * @param {number} amount - Transaction amount (positive for credit, negative for debit)
 * @param {string} description - Transaction description
 * @param {string} idempotencyKey - Same key on a retry, so the money moves only once
 * @returns {Promise} - Promise with the updated balance and transaction
 */

async function transact(walletId, amount, description, idempotencyKey) {
  try {
    const response = await fetch(`${API_ENDPOINTS.TRANSACT}/${walletId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({
        amount,
        description
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || errorData.errors?.[0]?.msg || `Error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Transaction error:', error);
    throw error;
  }
}

/**
 * Get transactions for a wallet
 * @param {string} walletId - Wallet ID
 * @param {number} skip - Number of transactions to skip (for pagination)
 * @param {number} limit - Maximum number of transactions to return
 * @param {string} sortBy - 'date' or 'amount'
 * @param {string} sortOrder - 'asc' or 'desc'
 * @returns {Promise} - Promise with array of transactions
 */
async function getTransactions(walletId, skip = 0, limit = 10, sortBy = 'date', sortOrder = 'desc') {
  try {
    const url = new URL(API_ENDPOINTS.TRANSACTIONS, window.location.origin);
    url.searchParams.append('walletId', walletId);
    url.searchParams.append('skip', skip);
    url.searchParams.append('limit', limit);
    url.searchParams.append('sort_by', sortBy);
    url.searchParams.append('sort_order', sortOrder);
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || errorData.errors?.[0]?.msg || `Error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Get transactions error:', error);
    throw error;
  }
}

/**
 * Get wallet details
 * @param {string} walletId - Wallet ID
 * @returns {Promise} - Promise with wallet data
 */
async function getWallet(walletId) {
  try {
    const response = await fetch(`${API_ENDPOINTS.WALLET}/${walletId}`);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || errorData.errors?.[0]?.msg || `Error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Get wallet error:', error);
    throw error;
  }
}
