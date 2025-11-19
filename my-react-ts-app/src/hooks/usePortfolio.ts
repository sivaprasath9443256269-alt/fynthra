import { useEffect, useState, useRef } from 'react';
import { Transaction, Portfolio, Holding } from '../models/portfolio';
import feed from '../utils/marketFeedClient';

const STORAGE_KEY = 'fyntra_portfolio_v1';

function uid() { return Math.random().toString(36).slice(2,9); }

export default function usePortfolio() {
  const [portfolio, setPortfolio] = useState<Portfolio>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Portfolio;
    } catch {}
    return { id: 'default', name: 'My Portfolio', transactions: [] };
  });

  // live prices map updated from market feed
  const priceMapRef = useRef<Record<string, number>>({});
  const [, setTick] = useState(0); // to force re-render when prices update

  useEffect(() => {
    const unsub = feed.subscribe((update) => {
      priceMapRef.current[update.symbol] = update.price;
      // nudge component consumers to update
      setTick(t => t + 1);
    });
    // ensure feed starts if necessary
    if (feed && (feed as any).connect) (feed as any).connect();
    return () => { try { unsub(); } catch {} };
  }, []);

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolio)); } catch {} }, [portfolio]);

  // accept transactions where currency is optional and allow flexible shapes from UI
  function addTransaction(tx: Omit<Transaction,'id'> & { currency?: Transaction['currency'] }) {
    const newTx: Transaction = { id: uid(), ...tx } as Transaction;
    setPortfolio(prev => ({ ...prev, transactions: [...prev.transactions, newTx] }));
    return newTx;
  }

  function removeTransaction(id: string) {
    setPortfolio(prev => ({ ...prev, transactions: prev.transactions.filter(t => t.id !== id) }));
  }

  function clear() { setPortfolio({ id: 'default', name: 'My Portfolio', transactions: [] }); }

  function holdings(): Holding[] {
    const map: Record<string, { qty:number; cost:number }> = {};
    for (const t of portfolio.transactions) {
      const q = t.type === 'buy' ? t.quantity : -t.quantity;
      if (!map[t.symbol]) map[t.symbol] = { qty: 0, cost: 0 };
      const entry = map[t.symbol];
      // running average cost (simple)
      const totalCost = entry.cost * entry.qty + t.price * q;
      const newQty = entry.qty + q;
      entry.qty = newQty;
      entry.cost = newQty ? totalCost / newQty : 0;
    }
    return Object.keys(map).map(sym => ({ symbol: sym, quantity: map[sym].qty, avgCost: +(map[sym].cost || 0).toFixed(2) }));
  }

  // enhanced holdings with market price and unrealized P&L
  function holdingsWithMarket() {
    const base = holdings();
    return base.map(h => {
      const marketPrice = priceMapRef.current[h.symbol];
      const marketValue = marketPrice ? +(marketPrice * h.quantity) : undefined;
      const costValue = +(h.avgCost * h.quantity);
      const unrealized = (marketValue !== undefined) ? +(marketValue - costValue).toFixed(2) : undefined;
      const unrealizedPercent = (marketValue !== undefined && costValue) ? +((unrealized! / costValue) * 100).toFixed(2) : undefined;
      return { ...h, marketPrice, marketValue, unrealized, unrealizedPercent } as any;
    });
  }

  return { portfolio, addTransaction, removeTransaction, clear, holdings, holdingsWithMarket, _priceMapRef: priceMapRef };
}
