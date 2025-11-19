import React, { useEffect, useState } from 'react';
import MarketTicker from '../components/MarketTicker';
import MarketsOverview from '../components/MarketsOverview';
import useWatchlist from '../hooks/useWatchlist';
import { fetchMarkets, Instrument } from '../utils/marketApi';
import { formatCurrency } from '../utils/currency';

// Compact watchlist bar shown under the ticker. Reads symbols from useWatchlist
// and looks up the latest prices from fetchMarkets mock (fast). Allows quick
// removal from watchlist and shows price + change.
const WatchlistBar: React.FC = () => {
  const watch = useWatchlist();
  const [map, setMap] = useState<Record<string, Instrument>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (!watch.list.length) { setMap({}); return; }
    setLoading(true);
    fetchMarkets().then(data => {
      if (!mounted) return;
      const all = [...data.stocks, ...data.commodities, ...(data.mutualFunds || [])];
      const m: Record<string, Instrument> = {};
      all.forEach(i => { m[i.symbol] = i; });
      setMap(m);
      setLoading(false);
    }).catch(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [watch.list.join(',')]);

  if (watch.list.length === 0) return null;

  return (
    <div className="watchlist-bar container" aria-label="Your watchlist">
      <div className="watchlist-inner">
        {watch.list.map(sym => {
          const it = map[sym];
          const price = it ? formatCurrency(it.price, { currency: it.currency ?? 'USD' }) : '—';
          const change = it ? it.change : 0;
          const isUp = change >= 0;
          return (
            <div key={sym} className="watchlist-pill" role="button" tabIndex={0} onClick={() => { /* no-op: quick glance */ }}>
              <div className="watchlist-symbol">{sym}</div>
              <div className="watchlist-price">{price}</div>
              <div className={`watchlist-change ${isUp ? 'up' : 'down'}`}>{isUp ? '▲' : '▼'} {Math.abs(change).toFixed(2)}</div>
              <button className="star active" aria-label={`Remove ${sym} from watchlist`} onClick={(e) => { e.stopPropagation(); watch.toggle(sym); }}>
                ✕
              </button>
            </div>
          );
        })}
        {loading && <div className="muted">Refreshing…</div>}
      </div>
    </div>
  );
};

const Markets: React.FC = () => {
  return (
    <main>
      <MarketTicker />
      <WatchlistBar />
      <MarketsOverview />
    </main>
  );
};

export default Markets;
