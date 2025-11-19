const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const { parse } = require('csv-parse/sync');

dotenv.config({ path: path.join(__dirname, '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fyntra';

const Market = require('./models/market');
const Portfolio = require('./models/portfolio');
const User = require('./models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fetch = require('node-fetch');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

// Simple JWT auth middleware — sets req.user if token valid
function authenticateJWT(req, res, next) {
  const auth = (req.headers.authorization || '').toString();
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ error: 'missing auth token' });
  const token = auth.replace('Bearer ', '').trim();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'invalid token' });
  }
}

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Basic endpoints
app.get('/api/ping', (req, res) => res.json({ ok: true, ts: Date.now() }));

app.get('/api', (req, res) => {
  res.json({ ok: true, endpoints: ['/api/ping', '/api/markets', '/api/import/groww-csv'] });
});

// Markets (read from MongoDB if available)
app.get('/api/markets', async (req, res) => {
  try {
    const list = await Market.find({}).limit(200).lean().exec();
    res.json({ source: 'mongodb', markets: list });
  } catch (e) {
    console.warn('market read failed', e && e.message);
    res.json({ source: 'mock', markets: [] });
  }
});

// Groww CSV import: upload and parse, return preview
app.post('/api/import/groww-csv', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'file required' });
  try {
    const text = req.file.buffer.toString('utf8');
    const records = parse(text, { columns: true, skip_empty_lines: true, trim: true });
    const holdings = records.map(r => {
      const name = r['Scheme/Name'] || r['Name'] || r['Scheme Name'] || r['Fund Name'] || r['Instrument'];
      const isin = r['ISIN'] || r['ISIN Code'] || r['ISIN/Code'];
      const quantity = Number(r['Quantity'] || r['Qty'] || r['Units'] || 0);
      const avgPrice = Number(r['Avg. Price'] || r['Average'] || r['Avg Price'] || r['Cost'] || 0);
      const currentPrice = Number(r['Current NAV'] || r['LTP'] || r['Market Price'] || r['Market Value'] || 0);
      const type = (r['Type'] || '').toLowerCase().includes('fund') ? 'mutualFund' : 'equity';
      return { symbol: isin || name, name, quantity, avgPrice, currentPrice, type };
    });
    return res.json({ ok: true, count: holdings.length, holdings });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'parse error' });
  }
});

// Persist parsed Groww holdings to MongoDB for a user
app.post('/api/import/groww-csv/save', async (req, res) => {
  const { uid, holdings } = req.body || {};
  if (!uid) return res.status(400).json({ error: 'uid required' });
  if (!Array.isArray(holdings)) return res.status(400).json({ error: 'holdings array required' });
  try {
    const doc = await Portfolio.findOneAndUpdate({ uid }, { holdings, updatedAt: Date.now() }, { upsert: true, new: true });
    return res.json({ ok: true, uid: doc.uid, count: doc.holdings.length });
  } catch (e) {
    console.warn('Failed to save groww holdings', e && e.message);
    return res.status(500).json({ error: e.message || String(e) });
  }
});

// Auth: register and login using MongoDB + bcrypt + JWT
app.post('/api/auth/register', async (req, res) => {
  const { email, password, displayName } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  try {
    const existing = await User.findOne({ email }).exec();
    if (existing) return res.status(409).json({ error: 'email already in use' });
    const saltRounds = 10;
    const hash = await bcrypt.hash(password, saltRounds);
    const user = new User({ email, passwordHash: hash, displayName });
    await user.save();
    const token = jwt.sign({ uid: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ ok: true, uid: user._id, token });
  } catch (e) {
    console.warn('register failed', e && e.message);
    return res.status(500).json({ error: e.message || String(e) });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  try {
    const user = await User.findOne({ email }).exec();
    if (!user) return res.status(401).json({ error: 'invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });
    const token = jwt.sign({ uid: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ ok: true, uid: user._id, token });
  } catch (e) {
    console.warn('login failed', e && e.message);
    return res.status(500).json({ error: e.message || String(e) });
  }
});

// Get current authenticated user's profile
app.get('/api/auth/me', authenticateJWT, async (req, res) => {
  try {
    const uid = req.user && req.user.uid;
    if (!uid) return res.status(401).json({ error: 'unauthorized' });
    const user = await User.findById(uid).select('-passwordHash').lean().exec();
    if (!user) return res.status(404).json({ error: 'user not found' });
    return res.json({ ok: true, user });
  } catch (e) {
    return res.status(500).json({ error: e.message || String(e) });
  }
});

// Google OAuth endpoints
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4000/api/auth/google/callback';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Return a Google OAuth consent URL
app.get('/api/auth/google/url', (req, res) => {
  const state = req.query.state || '';
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', GOOGLE_CLIENT_ID);
  url.searchParams.set('redirect_uri', GOOGLE_REDIRECT_URI);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('access_type', 'offline');
  if (state) url.searchParams.set('state', state);
  return res.json({ ok: true, url: url.toString() });
});

// Callback endpoint Google will redirect to with code
app.get('/api/auth/google/callback', async (req, res) => {
  const { code, state } = req.query || {};
  if (!code) return res.status(400).send('missing code');
  try {
    // Exchange code for tokens
    const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: code.toString(),
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: 'authorization_code'
      })
    });
    const tokenJson = await tokenResp.json();
    if (!tokenJson || !tokenJson.access_token) return res.status(400).json({ error: 'token exchange failed', details: tokenJson });

    // fetch userinfo
    const userResp = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` }
    });
    const profile = await userResp.json();
    const email = profile.email;
    if (!email) return res.status(400).json({ error: 'email not returned by google', profile });

    // Upsert user in MongoDB
    let user = await User.findOne({ email }).exec();
    if (!user) {
      user = new User({ email, displayName: profile.name || profile.given_name || email, passwordHash: '' });
      await user.save();
    }

    // create JWT and redirect to frontend
    const token = jwt.sign({ uid: user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    // redirect with token in fragment for client-side reading
    const redirectTo = `${FRONTEND_URL.replace(/\/$/, '')}/auth/google/callback#token=${token}`;
    return res.redirect(302, redirectTo);
  } catch (e) {
    console.error('google callback error', e && e.message, e);
    return res.status(500).json({ error: 'google oauth failed', message: e && e.message });
  }
});

// Get a user's portfolio (protected) — token uid must match requested uid
app.get('/api/portfolio/:uid', authenticateJWT, async (req, res) => {
  const uid = req.params.uid;
  if (!uid) return res.status(400).json({ error: 'uid required' });
  if (!req.user || req.user.uid !== uid) return res.status(403).json({ error: 'forbidden' });
  try {
    const doc = await Portfolio.findOne({ uid }).lean().exec();
    return res.json({ ok: true, portfolio: doc || { uid, holdings: [] } });
  } catch (e) {
    return res.status(500).json({ error: e.message || String(e) });
  }
});

// Add a market (admin/debug) - simple insert
app.post('/api/markets', async (req, res) => {
  const { symbol, name, exchange, price, change } = req.body || {};
  if (!symbol) return res.status(400).json({ error: 'symbol required' });
  try {
    const m = await Market.findOneAndUpdate({ symbol }, { symbol, name, exchange, price, change, ts: Date.now() }, { upsert: true, new: true });
    return res.json({ ok: true, market: m });
  } catch (e) {
    return res.status(500).json({ error: e.message || String(e) });
  }
});

// Connect to MongoDB and start server
mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true }).then(() => {
  const port = Number(process.env.PORT || 4000);
  app.listen(port, () => console.log(`Backend listening on http://localhost:${port} (mongodb connected)`));
}).catch(err => {
  console.error('Failed to connect to MongoDB', err && err.message);
  // start server anyway but indicate DB is not connected
  const port = Number(process.env.PORT || 4000);
  app.listen(port, () => console.log(`Backend listening on http://localhost:${port} (mongodb not connected)`));
});

module.exports = app;