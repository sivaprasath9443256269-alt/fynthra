import React, { useEffect, useState, useRef } from 'react';
import FocusTrap from 'focus-trap-react';
import { fetchIntraday, Instrument } from '../utils/marketApi';
import Sparkline from './Sparkline';
import { formatCurrency } from '../utils/currency';

import usePortfolio from '../hooks/usePortfolio';
import { useToast } from './ToastProvider';
import symbolRegistry from '../utils/symbolRegistry';
import useBodyScrollLock from '../hooks/useBodyScrollLock';

type Props = {
  instrument: Instrument | null;
  action?: 'buy' | 'sell';
  onClose: () => void;
};

const InstrumentModal: React.FC<Props> = ({ instrument, action, onClose }) => {
  const [data, setData] = useState<number[]>([]);
  const [ChartLine, setChartLine] = useState<any>(null);
  const portfolio = usePortfolio();
  const { push } = useToast();
  const [qty, setQty] = useState<number>(0);
  const [txPrice, setTxPrice] = useState<number>(instrument?.price ?? 0);
  const [fee, setFee] = useState<number>(0);
  const [txType, setTxType] = useState<'buy' | 'sell'>(action ?? 'buy');
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!instrument) return;
    let mounted = true;
    fetchIntraday(instrument.symbol, 60).then(arr => {
      if (!mounted) return;
      setData(arr.map(p => p.price));
    });
    // dynamic import of chart lib for enhanced modal chart
    let chartMounted = true;
    import('react-chartjs-2')
      .then(mod => { if (chartMounted) setChartLine(() => (mod as any).Line); })
      .catch(() => {});
    return () => { mounted = false; chartMounted = false; };
  }, [instrument]);

  useEffect(() => {
    if (!instrument) return;
    setTxPrice(instrument.price);
    if (action) setTxType(action);
  }, [instrument, action]);

  // lock body scroll while modal is open
  useBodyScrollLock(Boolean(instrument));

  if (!instrument) return null;

  const chartData = {
    labels: data.map((_, i) => `${i}`),
    datasets: [
      {
        label: `${instrument.symbol} price`,
        data,
  borderColor: instrument.change >= 0 ? 'var(--success)' : 'var(--danger)',
  backgroundColor: instrument.change >= 0 ? 'rgba(31,111,235,0.06)' : 'rgba(239,68,68,0.06)',
        tension: 0.2,
        pointRadius: 0,
        fill: true,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { display: false }, tooltip: { enabled: true } },
    scales: { x: { display: false }, y: { display: true, ticks: { callback: (v: any) => Number(v).toFixed(2) } } }
  };

  return (
    <FocusTrap
      focusTrapOptions={{
        onDeactivate: onClose,
        clickOutsideDeactivates: true,
        escapeDeactivates: true
      }}
    >
      <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
        <div className="modal" ref={modalRef} onClick={e => e.stopPropagation()}>
          <header>
            <h3>{instrument.symbol} — {instrument.name}</h3>
            <button onClick={onClose} aria-label="Close">✕</button>
          </header>
          <div className="modal-body">
            <div style={{display:'flex',gap:12,alignItems:'center'}}>
              <div className="muted">ISIN: {symbolRegistry.lookupBySymbol(instrument.symbol)?.isin ?? '—'}</div>
              <div className="muted">Exchange: {symbolRegistry.lookupBySymbol(instrument.symbol)?.exchange ?? '—'}</div>
            </div>
            <div className="modal-price">{formatCurrency(instrument.price, { currency: instrument.currency ?? 'USD' })} <span className={instrument.change>=0? 'up':'down'}>{instrument.change>=0?'+':''}{instrument.change.toFixed(2)}</span></div>
            <div className="modal-chart" style={{height:220}}>
              {ChartLine ? (
                <ChartLine data={chartData} options={chartOptions} />
              ) : (
                <Sparkline data={data.length? data : [instrument.price]} width={640} height={200} stroke={instrument.change>=0? 'var(--success)' : 'var(--danger)'} fill={'rgba(31,111,235,0.06)'} />
              )}
            </div>
            <p className="muted">Intraday data (mock). Use a market data provider to replace mock data with real prices.</p>
            <div className="trade-form">
              <h4>Trade</h4>
              <div className="trade-row">
                <label>Type</label>
                <select value={txType} onChange={e => setTxType(e.target.value as any)}>
                  <option value="buy">Buy</option>
                  <option value="sell">Sell</option>
                </select>
              </div>
              <div className="trade-row">
                <label>Quantity</label>
                <input type="number" min={0} value={qty} onChange={e => setQty(Number(e.target.value))} />
              </div>
              <div className="trade-row">
                <label>Price ({instrument.currency ?? 'USD'})</label>
                <input type="number" min={0} value={txPrice} onChange={e => setTxPrice(Number(e.target.value))} />
              </div>
              <div className="trade-row">
                <label>Fee</label>
                <input type="number" min={0} value={fee} onChange={e => setFee(Number(e.target.value))} />
              </div>
              <div className="trade-actions">
                <button onClick={() => {
                  if (!instrument) return;
                  if (!qty || qty <= 0) return push({ message: 'Enter quantity', type: 'error' });
                  portfolio.addTransaction({ symbol: instrument.symbol, type: txType, quantity: qty, price: txPrice, currency: instrument.currency ?? 'USD', date: (new Date()).toISOString(), fee });
                  push({ message: 'Transaction saved to portfolio', type: 'success' });
                  setQty(0);
                }}>{txType === 'buy' ? 'Buy' : 'Sell'}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </FocusTrap>
  );
};

export default InstrumentModal;
