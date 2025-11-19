const mongoose = require('mongoose');

const HoldingSchema = new mongoose.Schema({
  symbol: String,
  name: String,
  quantity: Number,
  avgPrice: Number,
  currentPrice: Number,
  type: String
});

const PortfolioSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  holdings: [HoldingSchema],
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Portfolio', PortfolioSchema);
