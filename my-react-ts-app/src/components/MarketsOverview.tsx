import React, { useEffect, useState, useRef } from 'react';
import useTilt from '../hooks/useTilt';
import useUiSettings from '../hooks/useUiSettings';
import { fetchMarkets, fetchHistorical, Instrument } from '../utils/marketApi';
import feed from '../utils/marketFeedClient';
import Sparkline from './Sparkline';
import { formatCurrency } from '../utils/currency';
import InstrumentModal from './InstrumentModal';
import useWatchlist from '../hooks/useWatchlist';
import { useToast } from './ToastProvider';

const MarketsOverview: React.FC = () => {
  const [stocks, setStocks] = useState<Instrument[]>([]);
  const [commodities, setCommodities] = useState<Instrument[]>([]);
  const [mutualFunds, setMutualFunds] = useState<Instrument[]>([]);
  const [historyMap, setHistoryMap] = useState<Record<string, number[]>>({});
  const [selected, setSelected] = useState<{ instrument: Instrument; action?: 'buy' | 'sell' } | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number>(Date.now());
  const [stockLimit, setStockLimit] = useState<number>(20);
  const [mfLimit, setMfLimit] = useState<number>(12);
  const [cmdLimit, setCmdLimit] = useState<number>(12);
  const [sampleEvery, setSampleEvery] = useState<number>(1); // 1 = show all, 4 = show every 4th
  const stocksRef = useRef<Instrument[]>([]);
  const commoditiesRef = useRef<Instrument[]>([]);
  const mutualFundsRef = useRef<Instrument[]>([]);
  const watch = useWatchlist();
  const { settings } = useUiSettings();
  const { push } = useToast();
  const [flashMap, setFlashMap] = useState<Record<string, number>>({});

  useEffect(() => {
    let mounted = true;
    let dailyTimer: any = null;
    fetchMarkets().then((d) => {
      if (!mounted) return;
      setStocks(d.stocks);
      setCommodities(d.commodities);
      const mf = d.mutualFunds || [];
      setMutualFunds(mf);
      stocksRef.current = d.stocks;
      commoditiesRef.current = d.commodities;
      mutualFundsRef.current = mf;

      // fetch historical for top items (small sample to keep it fast)
      const all = [...d.stocks.slice(0,6), ...d.commodities.slice(0,6), ...(d.mutualFunds || []).slice(0,6)];
      Promise.all(all.map(inst => fetchHistorical(inst.symbol, 7).then(arr => ({ symbol: inst.symbol, data: arr.map(p => p.price) })))).then(list => {
        if (!mounted) return;
        const map: Record<string, number[]> = {};
        list.forEach(x => { map[x.symbol] = x.data; });
        setHistoryMap(map);
      }).catch(() => {});

      // schedule a daily refresh to update daily metrics (prevClose/high/low/volume)
      dailyTimer = setInterval(() => {
        fetchMarkets().then((d2) => {
          if (!mounted) return;
          stocksRef.current = d2.stocks;
          commoditiesRef.current = d2.commodities;
          mutualFundsRef.current = d2.mutualFunds || [];
          setStocks(d2.stocks);
          setCommodities(d2.commodities);
          setMutualFunds(d2.mutualFunds || []);
          setLastUpdated(Date.now());
        }).catch(() => {});
      }, 24 * 60 * 60 * 1000);
    });
  // subscribe to mock feed
  const unsub = feed.subscribe((update) => {
      // update stocks
      let changed = false;
      stocksRef.current = stocksRef.current.map(it => {
        if (it.symbol === update.symbol) { changed = true; return { ...it, price: update.price, change: update.change }; }
        return it;
      });
      commoditiesRef.current = commoditiesRef.current.map(it => {
        if (it.symbol === update.symbol) { changed = true; return { ...it, price: update.price, change: update.change }; }
        return it;
      });
      // mutual funds
      // update mutual funds in-place if present
      const mf = mutualFundsRef.current.map(it => {
        if (it.symbol === update.symbol) { changed = true; return { ...it, price: update.price, change: update.change }; }
        return it;
      });
      if (changed) {
  // update both ref and state so UI re-renders and future updates use latest data
  mutualFundsRef.current = mf;
  setMutualFunds(mf);
      }
      if (changed) {
        // update history map: push latest price and trim to recent window
        setLastUpdated(Date.now());
        setHistoryMap(prev => {
          const next = { ...prev };
          const arr = (next[update.symbol] ?? []).slice();
          arr.push(update.price);
          if (arr.length > 30) arr.shift();
          next[update.symbol] = arr;
          return next;
        });
        setStocks([...stocksRef.current]);
        setCommodities([...commoditiesRef.current]);
        setMutualFunds(mf);
        setFlashMap(prev => ({ ...prev, [update.symbol]: Date.now() }));
        setTimeout(() => setFlashMap(prev => { const next = { ...prev }; delete next[update.symbol]; return next; }), 800);
      }
    });

    return () => { mounted = false; if (dailyTimer) clearInterval(dailyTimer); unsub(); };
  }, []);

  // small Tiltable wrapper to apply pointer tilt to children
  const Tiltable: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const r = useRef<HTMLDivElement | null>(null);
    useTilt(r, Boolean(settings.tiltEnabled), Number(settings.tiltIntensity));
    return <div ref={r} data-tilt="true">{children}</div>;
  };

  return (
    <>
    <section className="markets container">
      <div className="markets-header">
        <h2>Market Snapshot</h2>
        <div className="markets-header-controls">
          <div className="muted">Last update: {new Date(lastUpdated).toLocaleString()}</div>
          <div className="sampling-control">
            <label className="muted">Sampling</label>
            <select value={sampleEvery} onChange={e => setSampleEvery(Number(e.target.value))}>
              <option value={1}>Show all</option>
              <option value={2}>Pick every 2</option>
              <option value={3}>Pick every 3</option>
              <option value={4}>Pick every 4</option>
            </select>
          </div>
        </div>
      </div>
      <div className="markets-grid">
        <div className="markets-column">
          <h3>Stocks</h3>
          { (sampleEvery === 1 ? stocks : stocks.filter((_,i) => i % sampleEvery === 0)).slice(0, stockLimit).map((s, i) => (
            <Tiltable key={s.symbol}>
            <div className="market-card" onClick={() => { try { (window as any).navigateToInstrument?.(s.symbol); } catch {} }} style={{ animationDelay: `${i * 40}ms` }}>
              <div className="card-meta">
                <button className={`star ${watch.has(s.symbol)? 'active':''}`} onClick={(e) => { e.stopPropagation(); const added = !watch.has(s.symbol); watch.toggle(s.symbol); push({ message: (added? 'Added to watchlist' : 'Removed from watchlist'), type: 'success' }); }} aria-label="Toggle watchlist">{watch.has(s.symbol)? '★':'☆'}</button>
                <div style={{display:'flex',flexDirection:'column'}}>
                  <div className="card-name">{s.symbol}</div>
                  <div className="card-sub muted">{s.name} {s.exchange ? (<span style={{marginLeft:8, fontSize:12, padding:'4px 8px', borderRadius:8, background:'rgba(15,23,36,0.02)', color:'var(--muted)'}}>{s.exchange}</span>) : null}</div>
                </div>
                <span className="currency-badge">{s.currency ?? 'USD'}</span>
              </div>
              <div className="card-right">
                <div style={{display:'flex',alignItems:'center',justifyContent:'flex-end',gap:12}}>
                  <div className={flashMap[s.symbol] ? 'price-flash card-price' : 'card-price'}>{formatCurrency(s.price, { currency: s.currency ?? 'USD' })}</div>
                  <div className={`card-percent ${s.change>=0? 'up':'down'}`}>{s.change>=0?'+':''}{s.change.toFixed(2)}</div>
                </div>
                <div style={{display:'flex',gap:10,alignItems:'center',justifyContent:'flex-end',marginTop:8}}>
                  {s.prevClose !== undefined && <div className="muted" style={{fontSize:12}}>Prev: {formatCurrency(s.prevClose, { currency: s.currency ?? 'USD' })}</div>}
                  {s.high !== undefined && s.low !== undefined && <div className="muted" style={{fontSize:12}}>H/L: {formatCurrency(s.high, { currency: s.currency ?? 'USD' })}/{formatCurrency(s.low, { currency: s.currency ?? 'USD' })}</div>}
                  {s.volume !== undefined && <div className="muted" style={{fontSize:12}}>Vol: {s.volume.toLocaleString()}</div>}
                </div>
                <div className="card-sparkline">
                  <Sparkline data={historyMap[s.symbol] ?? [s.price]} width={140} height={36} stroke={s.change>=0? 'var(--success)' : 'var(--danger)'} />
                </div>
                <div className="market-actions" onClick={(e) => e.stopPropagation()}>
                  <button className="action-btn buy" onClick={() => setSelected({ instrument: s, action: 'buy' })} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelected({ instrument: s, action: 'buy' }); }}>Buy</button>
                  <button className="action-btn sell" onClick={() => setSelected({ instrument: s, action: 'sell' })} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelected({ instrument: s, action: 'sell' }); }}>Sell</button>
                </div>
              </div>
            </div>
            </Tiltable>
          ))}
          {stocks.length > stockLimit && <div style={{textAlign:'center', marginTop:8}}><button className="btn" onClick={() => setStockLimit(l => Math.min(100, l + 20))}>Load more stocks</button></div>}
        </div>

        <div className="markets-column">
          <h3>Commodities</h3>
          { (sampleEvery === 1 ? commodities : commodities.filter((_,i) => i % sampleEvery === 0)).slice(0, cmdLimit).map((c, i) => (
            <Tiltable key={c.symbol}>
            <div className="market-card" onClick={() => { try { (window as any).navigateToInstrument?.(c.symbol); } catch {} }} style={{ animationDelay: `${i * 40}ms` }}>
              <div className="card-meta">
                <button className={`star ${watch.has(c.symbol)? 'active':''}`} onClick={(e) => { e.stopPropagation(); const added = !watch.has(c.symbol); watch.toggle(c.symbol); push({ message: (added? 'Added to watchlist' : 'Removed from watchlist'), type: 'success' }); }} aria-label="Toggle watchlist">{watch.has(c.symbol)? '★':'☆'}</button>
                <div style={{display:'flex',flexDirection:'column'}}>
                  <div className="card-name">{c.symbol}</div>
                  <div className="card-sub muted">{c.name} {c.exchange ? (<span style={{marginLeft:8, fontSize:12, padding:'4px 8px', borderRadius:8, background:'rgba(15,23,36,0.02)', color:'var(--muted)'}}>{c.exchange}</span>) : null}</div>
                </div>
                <span className="currency-badge">{c.currency ?? 'USD'}</span>
              </div>
              <div className="card-right">
                <div style={{display:'flex',alignItems:'center',justifyContent:'flex-end',gap:12}}>
                  <div className={flashMap[c.symbol] ? 'price-flash card-price' : 'card-price'}>{formatCurrency(c.price, { currency: c.currency ?? 'USD' })}</div>
                  <div className={`card-percent ${c.change>=0? 'up':'down'}`}>{c.change>=0?'+':''}{c.change.toFixed(2)}</div>
                </div>
                <div style={{display:'flex',gap:10,alignItems:'center',justifyContent:'flex-end',marginTop:8}}>
                  {c.prevClose !== undefined && <div className="muted" style={{fontSize:12}}>Prev: {formatCurrency(c.prevClose, { currency: c.currency ?? 'USD' })}</div>}
                  {c.high !== undefined && c.low !== undefined && <div className="muted" style={{fontSize:12}}>H/L: {formatCurrency(c.high, { currency: c.currency ?? 'USD' })}/{formatCurrency(c.low, { currency: c.currency ?? 'USD' })}</div>}
                  {c.volume !== undefined && <div className="muted" style={{fontSize:12}}>Vol: {c.volume.toLocaleString()}</div>}
                </div>
                <div className="card-sparkline">
                  <Sparkline data={historyMap[c.symbol] ?? [c.price]} width={140} height={36} stroke={c.change>=0? 'var(--success)' : 'var(--danger)'} />
                </div>
                <div className="market-actions" onClick={(e)=>e.stopPropagation()}>
                  <button className="action-btn buy" onClick={() => setSelected({ instrument: c, action: 'buy' })} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelected({ instrument: c, action: 'buy' }); }}>Buy</button>
                  <button className="action-btn sell" onClick={() => setSelected({ instrument: c, action: 'sell' })} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelected({ instrument: c, action: 'sell' }); }}>Sell</button>
                </div>
              </div>
            </div>
            </Tiltable>
          ))}
          {commodities.length > cmdLimit && <div style={{textAlign:'center', marginTop:8}}><button className="btn" onClick={() => setCmdLimit(l => Math.min(50, l + 12))}>Load more commodities</button></div>}
        </div>
        <div className="markets-column">
          <h3>Mutual Funds</h3>
          {mutualFunds.length === 0 && <div className="muted">No mutual funds available (debug: check fetchMarkets / API_BASE)</div>}
          { (sampleEvery === 1 ? mutualFunds : mutualFunds.filter((_,i) => i % sampleEvery === 0)).slice(0, mfLimit).map((m, i) => (
            <Tiltable key={m.symbol}>
            <div className="market-card" onClick={() => { try { (window as any).navigateToInstrument?.(m.symbol); } catch {} }} style={{ animationDelay: `${i * 40}ms` }}>
              <div className="card-meta">
                <button className={`star ${watch.has(m.symbol)? 'active':''}`} onClick={(e) => { e.stopPropagation(); const added = !watch.has(m.symbol); watch.toggle(m.symbol); push({ message: (added? 'Added to watchlist' : 'Removed from watchlist'), type: 'success' }); }} aria-label="Toggle watchlist">{watch.has(m.symbol)? '★':'☆'}</button>
                <div style={{display:'flex',flexDirection:'column'}}>
                  <div className="card-name">{m.symbol}</div>
                  <div className="card-sub muted">{m.name} {m.exchange ? (<span style={{marginLeft:8, fontSize:12, padding:'4px 8px', borderRadius:8, background:'rgba(15,23,36,0.02)', color:'var(--muted)'}}>{m.exchange}</span>) : null}</div>
                </div>
                <span className="currency-badge">{m.currency ?? 'USD'}</span>
              </div>
              <div className="card-right">
                <div style={{display:'flex',alignItems:'center',justifyContent:'flex-end',gap:12}}>
                  <div className={flashMap[m.symbol] ? 'price-flash card-price' : 'card-price'}>{formatCurrency(m.price, { currency: m.currency ?? 'USD' })}</div>
                  <div className={`card-percent ${m.change>=0? 'up':'down'}`}>{m.change>=0?'+':''}{m.change.toFixed(2)}</div>
                </div>
                <div style={{display:'flex',gap:10,alignItems:'center',justifyContent:'flex-end',marginTop:8}}>
                  {m.prevClose !== undefined && <div className="muted" style={{fontSize:12}}>Prev: {formatCurrency(m.prevClose, { currency: m.currency ?? 'USD' })}</div>}
                  {m.high !== undefined && m.low !== undefined && <div className="muted" style={{fontSize:12}}>H/L: {formatCurrency(m.high, { currency: m.currency ?? 'USD' })}/{formatCurrency(m.low, { currency: m.currency ?? 'USD' })}</div>}
                  {m.volume !== undefined && <div className="muted" style={{fontSize:12}}>Vol: {m.volume.toLocaleString()}</div>}
                </div>
                <div className="card-sparkline">
                  <Sparkline data={historyMap[m.symbol] ?? [m.price]} width={140} height={36} stroke={m.change>=0? 'var(--success)' : 'var(--danger)'} />
                </div>
                <div className="market-actions" onClick={(e)=>e.stopPropagation()}>
                  <button className="action-btn buy" onClick={() => setSelected({ instrument: m, action: 'buy' })} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelected({ instrument: m, action: 'buy' }); }}>Buy</button>
                  <button className="action-btn sell" onClick={() => setSelected({ instrument: m, action: 'sell' })} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelected({ instrument: m, action: 'sell' }); }}>Sell</button>
                </div>
              </div>
            </div>
            </Tiltable>
          ))}
          {mutualFunds.length > mfLimit && <div style={{textAlign:'center', marginTop:8}}><button className="btn" onClick={() => setMfLimit(l => Math.min(50, l + 12))}>Load more mutual funds</button></div>}
        </div>
      </div>
    </section>
  {selected && <InstrumentModal instrument={selected.instrument} action={selected.action} onClose={() => setSelected(null)} />}
    </>
  );
};

export default MarketsOverview;
