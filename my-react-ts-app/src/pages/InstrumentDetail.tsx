import React, { useEffect, useState } from 'react';
import { fetchIntraday, fetchHistorical, fetchMarkets, Instrument } from '../utils/marketApi';
import Sparkline from '../components/Sparkline';
import { formatCurrency } from '../utils/currency';

const InstrumentDetail: React.FC<{ symbol: string | null }> = ({ symbol }) => {
  const [inst, setInst] = useState<Instrument | null>(null);
  const [intraday, setIntraday] = useState<number[]>([]);
  const [history, setHistory] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!symbol) return;
    let mounted = true;
    setLoading(true);
    fetchMarkets().then(data => {
      if (!mounted) return;
      const all = [...data.stocks, ...data.commodities, ...(data.mutualFunds || [])];
      const found = all.find(x => x.symbol === symbol) || null;
      setInst(found);
    }).catch(() => {}).finally(() => { if (mounted) setLoading(false); });

    fetchIntraday(symbol, 120).then(arr => {
      if (!mounted) return;
      setIntraday(arr.map(p => p.price));
    }).catch(() => {});

    fetchHistorical(symbol, 60).then(arr => {
      if (!mounted) return;
      setHistory(arr.map(p => p.price));
    }).catch(() => {});

    return () => { mounted = false; };
  }, [symbol]);

  if (!symbol) return <div className="container"><div className="muted">No instrument selected</div></div>;

  return (
    <main className="container" style={{ paddingTop: 24 }}>
      <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <button className="btn" onClick={() => window.history.back()}>← Back</button>
          <div style={{ marginTop: 12 }}>
            <h2 style={{ marginBottom: 6 }}>{symbol} {inst?.exchange ? <span style={{fontSize:14, marginLeft:8, padding:'4px 8px', borderRadius:8, background:'rgba(15,23,36,0.04)'}}>{inst?.exchange}</span> : null}</h2>
            <div className="muted">{inst?.name}</div>
          </div>

          <div style={{ marginTop: 18, display: 'flex', gap: 18, alignItems: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{inst ? formatCurrency(inst.price, { currency: inst.currency ?? 'USD' }) : '—'}</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: inst && inst.change >= 0 ? 'var(--success)' : 'var(--danger)' }}>{inst ? (inst.change >= 0 ? '+' : '') + inst.change.toFixed(2) : ''}</div>
            <div className="muted">{inst?.lastUpdated ? new Date(inst.lastUpdated).toLocaleString() : ''}</div>
          </div>

          <div style={{ marginTop: 18 }}>
            <div style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.96), rgba(250,250,255,0.9))', padding: 12, borderRadius: 12 }}>
              <h4 style={{ margin: '0 0 8px' }}>Intraday</h4>
              <Sparkline data={intraday.length ? intraday : [inst?.price ?? 0]} width={720} height={180} stroke={inst && inst.change >= 0 ? 'var(--success)' : 'var(--danger)'} />
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
              {inst?.prevClose !== undefined && <div className="card" style={{ padding: 12 }}><div className="muted">Prev Close</div><div style={{ fontWeight: 800 }}>{formatCurrency(inst.prevClose!, { currency: inst.currency ?? 'USD' })}</div></div>}
              {inst?.high !== undefined && <div className="card" style={{ padding: 12 }}><div className="muted">High</div><div style={{ fontWeight: 800 }}>{formatCurrency(inst.high!, { currency: inst.currency ?? 'USD' })}</div></div>}
              {inst?.low !== undefined && <div className="card" style={{ padding: 12 }}><div className="muted">Low</div><div style={{ fontWeight: 800 }}>{formatCurrency(inst.low!, { currency: inst.currency ?? 'USD' })}</div></div>}
              {inst?.volume !== undefined && <div className="card" style={{ padding: 12 }}><div className="muted">Volume</div><div style={{ fontWeight: 800 }}>{inst.volume!.toLocaleString()}</div></div>}
            </div>

            <div style={{ marginTop: 18 }}>
              <h4>Historical (last 60 days)</h4>
              <div style={{ background: 'white', padding: 12, borderRadius: 12 }}>
                <Sparkline data={history.length ? history : [inst?.price ?? 0]} width={720} height={140} stroke="var(--accent-2)" />
              </div>
            </div>

          </div>
        </div>

        <aside style={{ width: 320 }}>
          <div className="card">
            <h4>Details</h4>
            <div style={{ marginTop: 8 }}>
              <div className="muted">Exchange</div>
              <div style={{ fontWeight: 800 }}>{inst?.exchange ?? '—'}</div>
            </div>
            <div style={{ marginTop: 8 }}>
              <div className="muted">Currency</div>
              <div style={{ fontWeight: 800 }}>{inst?.currency ?? 'USD'}</div>
            </div>
            <div style={{ marginTop: 8 }}>
              <div className="muted">Last updated</div>
              <div style={{ fontWeight: 800 }}>{inst?.lastUpdated ? new Date(inst.lastUpdated).toLocaleString() : '—'}</div>
            </div>
          </div>

          <div style={{ height: 12 }} />
          <div className="card">
            <h4>Actions</h4>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="action-btn buy">Buy</button>
              <button className="action-btn sell">Sell</button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default InstrumentDetail;
