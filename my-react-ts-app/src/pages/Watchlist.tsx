import React, { useEffect, useState } from 'react';
import useWatchlist from '../hooks/useWatchlist';
import { fetchMarkets, Instrument } from '../utils/marketApi';
import Sparkline from '../components/Sparkline';
import { formatCurrency } from '../utils/currency';
import InstrumentModal from '../components/InstrumentModal';
import Hero from '../components/Hero';

const Watchlist: React.FC = () => {
  const watch = useWatchlist();
  const [items, setItems] = useState<Instrument[]>([]);
  const [selected, setSelected] = useState<Instrument | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchMarkets().then(d => {
      if (!mounted) return;
      const all = [...d.stocks, ...d.commodities];
      const filtered = all.filter(i => watch.list.includes(i.symbol));
      setItems(filtered);
    });
    return () => { mounted = false; };
  }, [watch.list]);

  if (!watch.list.length) return (
    <section className="container">
      <h2>Your Watchlist is empty</h2>
      <p className="muted">Add instruments to your watchlist by clicking the star on market cards.</p>
    </section>
  );

  return (
    <main>
  <Hero showMedia={false} showCtas={false} showProjectedCard={false} showCopy={false} />
      <section className="container">
        <h2>Your Watchlist</h2>
        <div style={{marginTop:12}}>
          {items.map(it => (
            <div key={it.symbol} className="market-card" onClick={() => setSelected(it)}>
              <div>
                <strong>{it.symbol}</strong>
                <div className="muted">{it.name}</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontWeight:800}}>{formatCurrency(it.price, { currency: it.currency ?? 'USD' })}</div>
                <div className={`muted ${it.change>=0? 'up':'down'}`}>{it.change>=0?'+':''}{it.change.toFixed(2)}</div>
                <Sparkline data={[it.price]} width={140} height={36} />
              </div>
            </div>
          ))}
        </div>
      </section>
      {selected && <InstrumentModal instrument={selected} onClose={() => setSelected(null)} />}
    </main>
  );
};

export default Watchlist;
