const { param, body, query, validationResult } = require('express-validator');
const mongoose = require('mongoose');

// Transact validation
const validateTransact = [
  param('walletId')
    .exists()
    .withMessage('Wallet ID is required')
    .custom(value => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('Invalid wallet ID format');
      }
      return true;
    }),

  body('amount')
    .exists()
    .withMessage('Amount is required')
    .isNumeric()
    .withMessage('Amount must be a number')
    .toFloat()
    .custom(value => {
      // Check if it has more than 4 decimal places
      const valueStr = value.toString();
      const decimalPlaces = valueStr.includes('.') ? valueStr.split('.')[1].length : 0;

      if (decimalPlaces > 4) {
        throw new Error('Amount cannot have more than 4 decimal places');
      }

      return true;
    }),

  body('description')
    .optional()
    .trim(),

  // Check for unexpected fields
  (req, res, next) => {
    const allowedFields = ['amount', 'description'];
    const receivedFields = Object.keys(req.body);

    const unexpectedFields = receivedFields.filter(field => !allowedFields.includes(field));

    if (unexpectedFields.length > 0) {
      return res.status(400).json({
        errors: [{
          msg: `Unexpected fields: ${unexpectedFields.join(', ')}`,
          param: unexpectedFields
        }]
      });
    }

    next();
  }
];

// Get transactions validation
const validateGetTransactions = [
  query('walletId')
    .exists()
    .withMessage('Wallet ID is required')
    .custom(value => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('Invalid wallet ID format');
      }
      return true;
    }),

  query('skip')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Skip must be a non-negative integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),

  query("sort_by")
    .optional()
    .isIn(["date", "amount"])
    .withMessage("Invalid sort_by value. Allowed values: date, amount"),

  query("sort_order")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("Invalid sort_order value. Allowed values: asc, desc"),

  // Allow other query params but ignore them
  (req, res, next) => {
    // Extract only the valid parameters for processing
    req.validQueryParams = {
      walletId: req.query.walletId,
      skip: req.query.skip !== undefined ? parseInt(req.query.skip) : 0,
      limit: req.query.limit !== undefined ? parseInt(req.query.limit) : 10
    };

    next();
  }
];

// Validation results middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  next();
};

module.exports = {
  validateTransact,
  validateGetTransactions,
  handleValidationErrors
};