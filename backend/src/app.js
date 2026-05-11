// SR Department Store — Backend API
// Node.js + Express + Prisma + OpenAI

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();

// ─── MIDDLEWARE ───────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { error: 'Too many requests, please try again later.' },
}));

// WhatsApp webhook — higher limit for incoming messages
app.use('/webhook/', rateLimit({
  windowMs: 60 * 1000,
  max: 500,
}));

// ─── ROUTES ──────────────────────────────────────────
app.use('/api/products',      require('./routes/products'));
app.use('/api/categories',    require('./routes/categories'));
app.use('/api/customers',     require('./routes/customers'));
app.use('/api/orders',        require('./routes/orders'));
app.use('/api/broadcasts',    require('./routes/broadcasts'));
app.use('/api/analytics',     require('./routes/analytics'));
app.use('/api/ai',            require('./routes/ai'));
app.use('/webhook/whatsapp',  require('./routes/webhook'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString(), version: '1.0.0' });
});

// ─── ERROR HANDLER ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`SR Store API running on :${PORT}`));
module.exports = app;
