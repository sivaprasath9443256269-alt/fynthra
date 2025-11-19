import { useEffect, useState } from 'react';

const STORAGE_KEY = 'fyntra_watchlist_v1';

export default function useWatchlist() {
  const [list, setList] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
  }, [list]);

  const add = (symbol: string) => setList(prev => prev.includes(symbol) ? prev : [...prev, symbol]);
  const remove = (symbol: string) => setList(prev => prev.filter(s => s !== symbol));
  const toggle = (symbol: string) => setList(prev => prev.includes(symbol) ? prev.filter(s => s !== symbol) : [...prev, symbol]);
  const has = (symbol: string) => list.includes(symbol);

  return { list, add, remove, toggle, has };
}
