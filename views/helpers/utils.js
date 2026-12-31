/**
 * Utility functions for the Wallet System
 */

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

/**
 * Format an amount as rupees, e.g. ₹1,00,000.50
 * @param {number} value - The value to format
 * @returns {string} - Formatted currency string
 */
function formatCurrency(value) {
  return rupees.format(value);
}

/**
 * Escape user-entered text before placing it in an HTML template
 * @param {string} value - Text to escape
 * @returns {string} - Text that is safe inside HTML
 */
function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

/**
 * Format a date in a user-friendly format
 * @param {Date} date - Date to format
 * @returns {string} - Formatted date string
 */
function formatDate(date) {
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Handle API errors in a consistent way
 * @param {Error} error - The error object
 * @returns {string} - User-friendly error message
 */
function handleApiError(error) {
  console.error('API Error:', error);
  
  if (error.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
}
