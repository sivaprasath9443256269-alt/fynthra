import React, { useEffect, useState } from 'react';
import useAlerts from '../hooks/useAlerts';
import useWatchlist from '../hooks/useWatchlist';
import { useToast } from '../components/ToastProvider';

const Alerts: React.FC = () => {
  const watch = useWatchlist();
  const { alerts, add, remove, toggle } = useAlerts();
  const [symbol, setSymbol] = useState(watch.list[0] ?? 'AAPL');
  const [op, setOp] = useState<'gt'|'lt'>('gt');
  const [price, setPrice] = useState(100);

  const { push } = useToast();
  useEffect(() => {
    const onTrigger = (e: any) => {
      const { alert, update } = e.detail || {};
      if (alert && update) push({ message: `Alert: ${alert.symbol} ${alert.operator==='gt'? '>' : '<' } ${alert.price} triggered (now ${update.price})`, type: 'info' });
    };
    window.addEventListener('fyntra:alert-triggered', onTrigger as EventListener);
    return () => window.removeEventListener('fyntra:alert-triggered', onTrigger as EventListener);
  }, []);

  return (
    <div className="container page">
      <h2>Alerts</h2>
      <p className="muted">Create price and percentage-move alerts for your watchlist.</p>
      <div className="card">
        <div style={{display:'flex',gap:12,alignItems:'center'}}>
          <select value={symbol} onChange={e => setSymbol(e.target.value)}>
            {watch.list.map(s => <option key={s} value={s}>{s}</option>)}
            <option value="AAPL">AAPL</option>
            <option value="MSFT">MSFT</option>
          </select>
          <select value={op} onChange={e => setOp(e.target.value as any)}>
            <option value="gt">Above</option>
            <option value="lt">Below</option>
          </select>
          <input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} />
          <button className="btn primary" onClick={() => add({ symbol, operator: op, price, active: true })}>Create</button>
        </div>

        <div style={{marginTop:12}}>
          <h3>Your alerts</h3>
          {alerts.length === 0 ? <div className="muted">No alerts yet</div> : (
            <ul>
              {alerts.map(a => (
                <li key={a.id}>{a.symbol} {a.operator==='gt'? '>' : '<'} {a.price} — <button className="btn" onClick={() => toggle(a.id)}>{a.active? 'Disable' : 'Enable'}</button> <button className="btn" onClick={() => remove(a.id)}>Remove</button></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Alerts;
