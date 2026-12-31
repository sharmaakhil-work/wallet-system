// Money is held as an integer number of paise everywhere inside the app.
// Rupee decimals exist only at the edges: request bodies and responses.
const DECIMAL = /^(-?)(\d+)(?:\.(\d+))?$/;

// Parses the decimal text directly. Multiplying by 100 would bring back the
// float error this module exists to avoid (1.15 * 100 === 114.99999999999999).
const toPaise = (value) => {
  if (typeof value !== 'number' && typeof value !== 'string') {
    throw new Error('must be a number');
  }

  const match = DECIMAL.exec(String(value).trim());
  if (!match) throw new Error('must be a number');

  const [, sign, rupees, fraction = ''] = match;
  if (fraction.length > 2) throw new Error('cannot have more than 2 decimal places');

  const paise = Number(rupees + fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(paise)) throw new Error('is too large');

  return sign && paise !== 0 ? -paise : paise;
};

const fromPaise = (paise) => paise / 100;

module.exports = { toPaise, fromPaise };
