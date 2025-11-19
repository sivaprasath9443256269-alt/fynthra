import React, { useEffect, useState, useRef } from 'react';
import useParallax from '../hooks/useParallax';
import { fetchMarkets, Instrument } from '../utils/marketApi';
import { formatCurrency } from '../utils/currency';
import feed from '../utils/marketFeedClient';

const TickerItem: React.FC<{ item: Instrument }> = ({ item }) => {
  const up = item.change >= 0;
  return (
    <div className="ticker-item">
      <strong>{item.symbol}</strong>
      <span className="ticker-price">{formatCurrency(item.price, { currency: item.currency ?? 'USD' })}</span>
      <span className="ticker-currency">{item.currency ?? 'USD'}</span>
      <span className={`ticker-change ${up ? 'up' : 'down'}`}>{up ? '▲' : '▼'} {Math.abs(item.change).toFixed(2)}</span>
    </div>
  );
};

const MarketTicker: React.FC = () => {
  const [items, setItems] = useState<Instrument[]>([]);
  const [flashMap, setFlashMap] = useState<Record<string, number>>({});
  const itemsRef = useRef<Instrument[]>([]);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  useParallax(parallaxRef, 8);

  async function load() {
    const data = await fetchMarkets();
    // include top 3 stocks, top 3 mutual funds and top 3 commodities
    const list: Instrument[] = [
      ...data.stocks.slice(0,3),
      ...(data.mutualFunds || []).slice(0,3),
      ...data.commodities.slice(0,3),
    ];
    itemsRef.current = list;
    setItems(list);
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 30000);

    // subscribe to mock feed updates and merge
    const unsub = feed.subscribe((update) => {
      let changed = false;
      const newList = itemsRef.current.map(it => {
        if (it.symbol === update.symbol) {
          changed = true;
          return { ...it, price: update.price, change: update.change };
        }
        return it;
      });
      if (changed) {
        itemsRef.current = newList;
        setItems(newList);
        // mark flash
        setFlashMap(prev => ({ ...prev, [update.symbol]: Date.now() }));
        // clear after timeout
        setTimeout(() => setFlashMap(prev => { const next = { ...prev }; delete next[update.symbol]; return next; }), 800);
      }
    });

    return () => { clearInterval(id); unsub(); };
  }, []);

  if (!items.length) return null;

  return (
    <div className="market-ticker" aria-hidden>
      <div className="ticker-track" ref={trackRef => { if (trackRef) parallaxRef.current = trackRef; }}>
        {items.concat(items).map((it, idx) => (
          <div key={`${it.symbol}-${idx}`} className={flashMap[it.symbol] ? 'price-flash' : ''}>
            <TickerItem item={it} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketTicker;
