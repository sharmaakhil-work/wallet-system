const { param, body, validationResult } = require('express-validator');
const mongoose = require('mongoose');

// Setup wallet validation
const validateSetupWallet = [
  body('name')
    .exists()
    .withMessage('Wallet name is required')
    .trim()
    .notEmpty()
    .withMessage('Wallet name cannot be empty'),
  
  body('balance')
    .optional()
    .isNumeric()
    .withMessage('Balance must be a number')
    .toFloat()
    .custom(value => {
      // Check if it has more than 4 decimal places
      const valueStr = value.toString();
      const decimalPlaces = valueStr.includes('.') ? valueStr.split('.')[1].length : 0;
      
      if (decimalPlaces > 4) {
        throw new Error('Balance cannot have more than 4 decimal places');
      }
      
      return true;
    }),
  
  // Check for unexpected fields
  (req, res, next) => {
    const allowedFields = ['name', 'balance'];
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

// Get wallet validation
const validateGetWallet = [
  param('id')
    .exists()
    .withMessage('Wallet ID is required')
    .custom(value => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('Invalid wallet ID format');
      }
      return true;
    }),
  
  // Filter any query params
  (req, res, next) => {
    // For GET request, we allow the request to proceed even with extra query params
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
  validateSetupWallet,
  validateGetWallet,
  handleValidationErrors
};