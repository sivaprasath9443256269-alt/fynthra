const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fyntra';
const Market = require('./models/market');

async function run() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const now = Date.now();
  const samples = [
    { symbol: 'RELIANCE.NS', name: 'Reliance Industries', exchange: 'NSE', price: 2345.12, change: 1.2, ts: new Date(now) },
    { symbol: 'TCS.NS', name: 'Tata Consultancy Services', exchange: 'NSE', price: 3300.5, change: -0.4, ts: new Date(now) }
  ];
  for (const s of samples) {
    await Market.findOneAndUpdate({ symbol: s.symbol }, s, { upsert: true, new: true });
    console.log('seeded', s.symbol);
  }
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(2); });
