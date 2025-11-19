export type Instrument = {
  symbol: string;
  name: string;
  price: number;
  change: number; // absolute
  changePercent: number;
  currency?: 'USD' | 'INR';
  // optional live/daily fields
  exchange?: 'NSE' | 'BSE' | 'USD' | 'COM';
  high?: number;
  low?: number;
  volume?: number;
  prevClose?: number;
  lastUpdated?: string; // ISO timestamp
};

const MOCK_DATA: Record<string, Instrument[]> = {
  stocks: [
    // Indian market seeds (NSE/BSE) — prices are in INR
    { symbol: 'RELIANCE.NS', name: 'Reliance Industries Ltd', price: 2400.50, change: +12.40, changePercent: 0.52, currency: 'INR', exchange: 'NSE' },
    { symbol: 'TCS.NS', name: 'Tata Consultancy Services Ltd', price: 3300.75, change: -8.12, changePercent: -0.25, currency: 'INR', exchange: 'NSE' },
    { symbol: 'INFY.NS', name: 'Infosys Ltd', price: 1600.10, change: +5.60, changePercent: 0.35, currency: 'INR', exchange: 'NSE' },
    { symbol: 'HDFCBANK.NS', name: 'HDFC Bank Ltd', price: 1450.30, change: +6.10, changePercent: 0.42, currency: 'INR', exchange: 'NSE' },
    { symbol: 'ICICIBANK.NS', name: 'ICICI Bank Ltd', price: 900.25, change: -3.50, changePercent: -0.39, currency: 'INR', exchange: 'NSE' },
    { symbol: 'HINDUNILVR.NS', name: 'Hindustan Unilever Ltd', price: 2400.00, change: +4.20, changePercent: 0.18, currency: 'INR', exchange: 'NSE' },
    { symbol: 'SBIN.NS', name: 'State Bank of India', price: 720.10, change: +2.15, changePercent: 0.30, currency: 'INR', exchange: 'NSE' },
    { symbol: 'LT.NS', name: 'Larsen & Toubro Ltd', price: 2100.45, change: -5.40, changePercent: -0.26, currency: 'INR', exchange: 'NSE' },
    { symbol: 'HDFC.NS', name: 'HDFC Ltd', price: 2600.80, change: +9.75, changePercent: 0.38, currency: 'INR', exchange: 'NSE' },
    { symbol: 'AXISBANK.NS', name: 'Axis Bank Ltd', price: 820.60, change: -1.20, changePercent: -0.15, currency: 'INR', exchange: 'NSE' },
    // include a couple of BSE tickers (use .BO suffix)
    { symbol: 'RELIANCE.BO', name: 'Reliance Industries Ltd (BSE)', price: 2402.00, change: +11.80, changePercent: 0.49, currency: 'INR', exchange: 'BSE' },
    { symbol: 'TCS.BO', name: 'Tata Consultancy Services Ltd (BSE)', price: 3298.50, change: -7.50, changePercent: -0.23, currency: 'INR', exchange: 'BSE' },
  ],
  commodities: [
    // Prices are sample values (we will treat commodities as INR-priced for display)
    { symbol: 'XAU', name: 'Gold', price: 169836, change: -513, changePercent: -0.30 },
    { symbol: 'XAG', name: 'Silver', price: 22795, change: 196, changePercent: 0.87 },
    { symbol: 'OIL', name: 'Crude Oil', price: 14767, change: 66, changePercent: 0.45 },
  ],
  mutualFunds: [
    { symbol: 'AXISLT', name: 'Axis Long Term Equity Fund', price: 120.45, change: 0.25, changePercent: 0.21 },
    { symbol: 'HDFCBAL', name: 'HDFC Balanced Advantage Fund', price: 65.32, change: -0.12, changePercent: -0.18 },
    { symbol: 'SBIETF', name: 'SBI Nifty ETF', price: 58.9, change: 0.6, changePercent: 1.03 },
  ],
};

const API_BASE = import.meta.env.VITE_MARKET_API as string | undefined;
import { getUsdToInrRate } from './currency';

const DISPLAY_INR = (import.meta.env.VITE_DISPLAY_CURRENCY as string | undefined) === 'INR';

export async function fetchMarkets(): Promise<{ stocks: Instrument[]; commodities: Instrument[]; mutualFunds: Instrument[] }> {
  if (!API_BASE) {
    // Generate extended mock lists (top 100 stocks, 50 mutual funds, 50 commodities)
    const wiggle = (v: number) => +(v * (1 + (Math.random() - 0.5) * 0.01)).toFixed(2);

    // base stocks: reuse existing seeds then synthesize others
    const seedStocks = MOCK_DATA.stocks.slice();
    const stocks: Instrument[] = [];
    for (let i = 0; i < 100; i++) {
      const seed = seedStocks[i % seedStocks.length];
      const sym = i < seedStocks.length ? seed.symbol : `${(i % 2 === 0) ? 'STK' : 'NSE'}${1000 + i}`;
      const name = i < seedStocks.length ? seed.name : `Company ${i}`;
      const basePrice = seed.price ? seed.price * (1 + ((i % 7) - 3) * 0.02) : 100 + i;
      const currency = sym.endsWith('.NS') || sym.startsWith('NSE') ? 'INR' : 'USD';
      const exchange = sym.endsWith('.NS') ? 'NSE' : (sym.endsWith('.BO') ? 'BSE' : (currency === 'INR' ? 'NSE' : 'USD'));
      const price = +wiggle(basePrice);
      const change = +(Math.random() * 10 - 5).toFixed(2);
      const prevClose = +(price - change).toFixed(2);
      const high = +(Math.max(price, prevClose) * (1 + Math.random() * 0.01)).toFixed(2);
      const low = +(Math.min(price, prevClose) * (1 - Math.random() * 0.01)).toFixed(2);
      const volume = Math.round(1000 + Math.random() * 1000000);
      const lastUpdated = new Date().toISOString();
      stocks.push({ symbol: sym, name, price, change, changePercent: +(Math.random() * 2 - 1).toFixed(2), currency, exchange, high, low, volume, prevClose, lastUpdated });
    }

    const mutualFunds: Instrument[] = [];
    for (let i = 0; i < 50; i++) {
      const sym = `MF${1000 + i}`;
      const price = +(10 + Math.random() * 200).toFixed(2);
      const change = +(Math.random() * 4 - 2).toFixed(2);
      mutualFunds.push({ symbol: sym, name: `Mutual Fund ${i}`, price, change, changePercent: +(Math.random() * 2 - 1).toFixed(2), currency: 'INR', exchange: 'NSE', prevClose: +(price - change).toFixed(2), high: +(price * (1 + Math.random() * 0.01)).toFixed(2) as any, low: +(price * (1 - Math.random() * 0.01)).toFixed(2) as any, volume: Math.round(100 + Math.random() * 100000), lastUpdated: new Date().toISOString() });
    }

    const commodities: Instrument[] = [];
    for (let i = 0; i < 50; i++) {
      const sym = `CMD${100 + i}`;
      const price = +(1000 + Math.random() * 200000).toFixed(2);
      const change = +(Math.random() * 100 - 50).toFixed(2);
      commodities.push({ symbol: sym, name: `Commodity ${i}`, price, change, changePercent: +(Math.random() * 2 - 1).toFixed(2), currency: 'INR', exchange: 'COM', prevClose: +(price - change).toFixed(2), high: +(price * (1 + Math.random() * 0.01)).toFixed(2) as any, low: +(price * (1 - Math.random() * 0.01)).toFixed(2) as any, volume: Math.round(1000 + Math.random() * 100000), lastUpdated: new Date().toISOString() });
    }

    return { stocks, commodities, mutualFunds };
  }

  try {
    const res = await fetch(API_BASE + '/markets/overview');
    if (!res.ok) throw new Error('Network error');
    const json = await res.json();
    // attach currency metadata
    const attachStocks = (arr: any[]) => arr.map(i => ({ ...i, currency: (i.symbol && i.symbol.endsWith('.NS') ? 'INR' : 'USD') as 'INR' | 'USD' }));
    const attachCommodities = (arr: any[]) => arr.map(i => ({ ...i, currency: 'INR' as 'INR' | 'USD' }));
    const attachMutual = (arr: any[]) => arr.map(i => ({ ...i, currency: 'INR' as 'INR' | 'USD' }));
    return { stocks: attachStocks(json.stocks || []), commodities: attachCommodities(json.commodities || []), mutualFunds: attachMutual(json.mutualFunds || []) };
  } catch (e) {
    // fallback to mock
    const stocks = MOCK_DATA.stocks.map(i => ({ ...i, currency: (i.symbol.endsWith('.NS') ? 'INR' : 'USD') as 'INR' | 'USD' }));
    const commodities = MOCK_DATA.commodities.map(i => ({ ...i, currency: 'INR' as 'INR' | 'USD' }));
    const mutualFunds = MOCK_DATA.mutualFunds.map(i => ({ ...i, currency: 'INR' as 'INR' | 'USD' }));
    return { stocks, commodities, mutualFunds };
  }
}

export default { fetchMarkets };

// --- historical/intraday mock helpers
function makeSeries(base: number, points = 30) {
  const out: number[] = [];
  let v = base;
  for (let i = 0; i < points; i++) {
    v = +(v * (1 + (Math.random() - 0.5) * 0.01)).toFixed(2);
    out.push(v);
  }
  return out;
}

export async function fetchHistorical(symbol: string, days = 30): Promise<{ date: string; price: number }[]> {
  // If no API configured, generate mock series
  const base = 100 + Math.abs(symbol.charCodeAt(0) % 200);
  const series = makeSeries(base, days);
  const today = Date.now();
  return series.map((p, i) => ({ date: new Date(today - (days - i) * 24 * 3600 * 1000).toISOString().slice(0,10), price: p }));
}

export async function fetchIntraday(symbol: string, points = 60): Promise<{ time: string; price: number }[]> {
  const base = 100 + Math.abs(symbol.charCodeAt(0) % 200);
  const series = makeSeries(base, points);
  const now = Date.now();
  return series.map((p, i) => ({ time: new Date(now - (points - i) * 60 * 1000).toISOString(), price: p }));
}
