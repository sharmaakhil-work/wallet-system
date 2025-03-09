const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
// const limiter = require("./middlewares/rateLimiter");
const path = require("path");
const helmet = require('helmet');
const { connectDB } = require('./config/db');
const routes = require('./routes/walletRoutes');

console.log("**********")

// Load environment variables
dotenv.config();

// Connect to the database
connectDB();

const app = express();

// Middleware
// app.use(limiter);
// app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, "views")));

app.get("/home", (req, res) => {
  res.sendFile("views/index.html", { root: "./" });
});

// Routes
app.use('/', routes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: err.message || 'Something went wrong!',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

// Only start the server if this file is run directly (not during tests)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export app for testing
module.exports = app;