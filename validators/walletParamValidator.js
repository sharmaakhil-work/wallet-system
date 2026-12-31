const { param, body } = require('express-validator');
const { isObjectId, isMoney, allowOnlyFields, handleValidationErrors } = require('./common');

// Setup wallet validation
const validateSetupWallet = [
  body('name')
    .exists()
    .withMessage('Wallet name is required')
    .bail()
    .isString()
    .withMessage('Wallet name must be text')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Wallet name must be 1 to 100 characters'),

  body('balance')
    .optional()
    .custom(isMoney('Balance', (paise) => {
      if (paise < 0) throw new Error('Balance cannot be negative');
    })),

  allowOnlyFields('name', 'balance'),
];

// Get wallet validation
const validateGetWallet = [param('id').custom(isObjectId)];

module.exports = { validateSetupWallet, validateGetWallet, handleValidationErrors };
