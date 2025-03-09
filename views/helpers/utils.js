/**
 * Utility functions for the Wallet System
 */

/**
 * Format a currency value to 4 decimal places
 * @param {number} value - The value to format
 * @returns {string} - Formatted currency string
 */
function formatCurrency(value) {
  return parseFloat(value).toFixed(4);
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

/**
 * Validate decimal precision to ensure it's up to 4 decimal places
 * @param {number} value - Value to validate
 * @returns {boolean} - True if valid, false otherwise
 */
function validateDecimalPrecision(value) {
  const stringValue = value.toString();
  const decimalParts = stringValue.split('.');
  
  if (decimalParts.length > 1) {
    return decimalParts[1].length <= 4;
  }
  
  return true;
}
