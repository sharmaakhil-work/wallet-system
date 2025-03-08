const rateLimit = require("express-rate-limit");

// Custom key generator to rate limit per wallet ID
const walletRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each wallet ID to 1000 requests per window
  message: { message: "Too many transactions for this wallet, please try again later." },
  headers: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.params.walletId, // Use walletId instead of IP
});

module.exports = walletRateLimiter;
