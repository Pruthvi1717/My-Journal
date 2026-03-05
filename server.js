const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// ── Security & Middleware ─────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));
app.use(express.static('public'));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200,
  message: { error: 'Too many requests. Please try again later.' }
});
app.use('/api/', limiter);

// ── MongoDB ───────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/myjournal';
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected:', mongoose.connection.host))
  .catch(err => { console.error('❌ MongoDB error:', err.message); process.exit(1); });

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/entries',  require('./routes/entries'));
app.use('/api/goals',    require('./routes/goals'));
app.use('/api/memories', require('./routes/memories'));
app.use('/api/stats',    require('./routes/stats'));
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/ai',       require('./routes/ai'));
app.use('/api/images',   require('./routes/images'));

app.get('/api/health', (req, res) => res.json({
  status: 'ok',
  db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  ai: !!process.env.OPENAI_API_KEY ? 'configured' : 'not configured',
  images: !!process.env.CLOUDINARY_CLOUD_NAME ? 'configured' : 'not configured',
  timestamp: new Date().toISOString()
}));

app.get('*', (req, res) => res.sendFile(__dirname + '/public/index.html'));

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Journal server → http://localhost:${PORT}`);
  console.log(`🤖 AI: ${process.env.OPENAI_API_KEY ? '✅ OpenAI ready' : '❌ OPENAI_API_KEY missing'}`);
  console.log(`🖼  Images: ${process.env.CLOUDINARY_CLOUD_NAME ? '✅ Cloudinary ready' : '❌ Cloudinary keys missing'}\n`);
});

module.exports = app;
