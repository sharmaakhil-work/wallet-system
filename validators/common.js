const { validationResult } = require('express-validator');
const { toPaise } = require('../utils/money');

const isObjectId = (value) => {
  if (typeof value !== 'string' || !/^[0-9a-f]{24}$/i.test(value)) {
    throw new Error('Invalid wallet ID format');
  }
  return true;
};

// Checks a rupee amount, then hands the paise value to an optional extra rule.
const isMoney = (label, rule = () => {}) => (value) => {
  let paise;
  try {
    paise = toPaise(value);
  } catch (error) {
    throw new Error(`${label} ${error.message}`);
  }
  rule(paise);
  return true;
};

const allowOnlyFields = (...allowedFields) => (req, res, next) => {
  const unexpectedFields = Object.keys(req.body).filter((field) => !allowedFields.includes(field));

  if (unexpectedFields.length > 0) {
    return res.status(400).json({
      errors: [{
        msg: `Unexpected fields: ${unexpectedFields.join(', ')}`,
        param: unexpectedFields,
      }],
    });
  }

  next();
};

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  next();
};

module.exports = { isObjectId, isMoney, allowOnlyFields, handleValidationErrors };
