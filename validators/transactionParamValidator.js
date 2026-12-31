const { param, body, query, header } = require('express-validator');
const { isObjectId, isMoney, allowOnlyFields, handleValidationErrors } = require('./common');

// Transact validation
const validateTransact = [
  param('walletId').custom(isObjectId),

  header('idempotency-key')
    .optional()
    .matches(/^[\w-]{8,64}$/)
    .withMessage('Idempotency-Key must be 8 to 64 letters, digits, hyphens or underscores'),

  body('amount')
    .exists()
    .withMessage('Amount is required')
    .bail()
    .custom(isMoney('Amount', (paise) => {
      if (paise === 0) throw new Error('Amount cannot be zero');
    })),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text')
    .bail()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description cannot be longer than 200 characters'),

  allowOnlyFields('amount', 'description'),
];

// Get transactions validation
const validateGetTransactions = [
  query('walletId')
    .exists()
    .withMessage('Wallet ID is required')
    .bail()
    .custom(isObjectId),

  query('skip')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Skip must be a non-negative integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('sort_by')
    .optional()
    .isIn(['date', 'amount'])
    .withMessage('Invalid sort_by value. Allowed values: date, amount'),

  query('sort_order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Invalid sort_order value. Allowed values: asc, desc'),
];

module.exports = { validateTransact, validateGetTransactions, handleValidationErrors };
