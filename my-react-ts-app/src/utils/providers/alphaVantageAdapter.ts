/**
 * Alpha Vantage adapter (example). AlphaVantage provides stock/time series data.
 * For Indian exchanges you may need a local data provider or paid API (NSE/BSE/MCX). This adapter shows how to fetch via server proxy to keep api keys secret.
 */
import { Instrument } from '../marketApi';

const PROXY = import.meta.env.VITE_PROXY_URL as string | undefined;

async function fetchSymbolQuote(symbol: string): Promise<Instrument | null> {
  const q = new URLSearchParams({ function: 'GLOBAL_QUOTE', symbol });
  const url = PROXY ? `${PROXY}/proxy/alphavantage?${q.toString()}` : `https://www.alphavantage.co/query?${q.toString()}&apikey=${import.meta.env.VITE_ALPHAVANTAGE_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Network');
  const json = await res.json();
  const g = json['Global Quote'] || json['Global'] || null;
  if (!g) return null;
  const price = Number(g['05. price'] || g['05 price'] || g['price']);
  const change = Number(g['09. change'] || g['change'] || 0);
  return { symbol, name: symbol, price, change, changePercent: 0, currency: 'USD' } as Instrument;
}

export default { fetchSymbolQuote };
