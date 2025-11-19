const mongoose = require('mongoose');

const MarketSchema = new mongoose.Schema({
  symbol: { type: String, required: true, unique: true },
  name: String,
  exchange: String,
  price: Number,
  change: Number,
  ts: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Market', MarketSchema);
