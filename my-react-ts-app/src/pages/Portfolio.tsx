import React, { useState, useRef } from 'react';
import usePortfolio from '../hooks/usePortfolio';
import { useToast } from '../components/ToastProvider';
import { formatCurrency } from '../utils/currency';
import Hero from '../components/Hero';

const splitCsvLine = (line: string) => {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
      continue;
    }
    if (ch === ',' && !inQuotes) { result.push(cur); cur = ''; continue; }
    cur += ch;
  }
  result.push(cur);
  return result.map(s => s.trim());
};

const parseCsv = (text: string) => {
  const lines = text.split(/\r?\n/).filter(l => l.trim() !== '');
  if (lines.length === 0) return [];
  const hdr = splitCsvLine(lines[0]);
  const rows: any[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const obj: any = {};
    for (let j = 0; j < hdr.length; j++) obj[hdr[j] || `col${j}`] = cols[j] || '';
    rows.push(obj);
  }
  return rows;
};

const PortfolioPage: React.FC = () => {
  const { portfolio, addTransaction, removeTransaction, holdings, holdingsWithMarket } = usePortfolio();
  const [form, setForm] = useState<{ symbol: string; type: 'buy'|'sell'; quantity: number; price: number; currency?: 'USD'|'INR' }>({ symbol: 'AAPL', type: 'buy', quantity: 1, price: 100 });

  const hs = holdingsWithMarket ? holdingsWithMarket() : holdings();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [csvPreview, setCsvPreview] = useState<any[] | null>(null);
  const [csvCols, setCsvCols] = useState<string[] | null>(null);
  const [csvError, setCsvError] = useState<string | null>(null);
  const { push } = useToast();
  const [colMap, setColMap] = useState<{ symbol?: string; quantity?: string; price?: string; type?: string; date?: string } | null>(null);
  const [useFullFile, setUseFullFile] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importProgress, setImportProgress] = useState<{ done: number; total: number } | null>(null);
  const [importErrors, setImportErrors] = useState<Array<{ rowIndex: number; reason: string }>>([]);
  const [showGroww, setShowGroww] = useState(false);
  const [showZerodha, setShowZerodha] = useState(false);

  const parseCsvAll = async () => {
    const f = fileRef.current?.files?.[0];
    if (!f) return [];
    const txt = await f.text();
    return parseCsv(txt);
  };

  return (
    <main>
      <Hero showMedia={false} showCtas={false} showProjectedCard={false} showCopy={false} />
      <div className="container">
        <h2>Portfolio — {portfolio.name}</h2>

        <div style={{display:'grid', gridTemplateColumns: '1fr 420px', gap:20, alignItems:'start', marginTop:12}}>
          <div>
            <section>
              <h3>Add Transaction</h3>
              <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                <input value={form.symbol} onChange={e => setForm({...form, symbol: e.target.value.toUpperCase()})} style={{minWidth:120}} />
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value as 'buy'|'sell'})}>
                  <option value="buy">Buy</option>
                  <option value="sell">Sell</option>
                </select>
                <input type="number" value={form.quantity} onChange={e => setForm({...form, quantity: Number(e.target.value)})} style={{width:100}} />
                <input type="number" value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})} style={{width:120}} />
                <button className="btn primary" onClick={() => addTransaction({ symbol: form.symbol, type: form.type, quantity: form.quantity, price: form.price, currency: form.symbol.endsWith('.NS') ? 'INR' : 'USD', date: new Date().toISOString() })}>Add</button>
              </div>
            </section>

            <section style={{marginTop:18}}>
              <h3>Import from Groww (CSV)</h3>
              <p className="muted">If you use Groww, export your holdings CSV from Groww and import it here. This does not require your password — it just converts the exported file into transactions.</p>
              <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={async (e) => {
                  setCsvError(null); setCsvPreview(null); setCsvCols(null);
                  const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
                  try {
                    const txt = await f.text();
                    const parsed = parseCsv(txt);
                    if (!parsed || parsed.length === 0) { setCsvError('No rows found in CSV'); return; }
                    setCsvCols(Object.keys(parsed[0]));
                    setCsvPreview(parsed.slice(0, 10));
                    // auto-detect common column names
                    const cols = Object.keys(parsed[0]);
                    const find = (names: string[]) => cols.find(c => names.some(n => c.toLowerCase().includes(n)));
                    setColMap({
                      symbol: find(['symbol','scrip','instrument','name']),
                      quantity: find(['quantity','qty','holding','units']),
                      price: find(['avg','price','avg price','avgcost','avg_cost']),
                      type: find(['type','transaction','txn']),
                      date: find(['date','trade date','timestamp','time'])
                    });
                  } catch (err:any) { setCsvError(String(err?.message || err)); }
                }} />
                <button className="btn" onClick={() => fileRef.current?.click()}>Choose Groww CSV</button>
                <label style={{display:'flex',alignItems:'center',gap:8}}>
                  <input type="checkbox" checked={useFullFile} onChange={e => setUseFullFile(e.target.checked)} /> Import full file
                </label>
                <button className="btn" onClick={async () => {
                  if (!csvPreview || csvPreview.length === 0) { setCsvError('No CSV loaded'); return; }
                  if (!colMap) { setCsvError('Please map columns before importing'); return; }
                  const rows = useFullFile ? await parseCsvAll() : csvPreview || [];
                  // chunked import to keep UI responsive
                  const batchSize = 250; // tweakable
                  setIsImporting(true);
                  setImportErrors([]);
                  setImportProgress({ done: 0, total: rows.length });
                  let imported = 0;
                  for (let i = 0; i < rows.length; i += batchSize) {
                    const batch = rows.slice(i, i + batchSize);
                    for (let j = 0; j < batch.length; j++) {
                      const rowIndex = i + j;
                      const row = batch[j];
                      try {
                        const symbol = (row[colMap.symbol || ''] || '').toString().trim();
                        const qty = Number(row[colMap.quantity || '']);
                        const price = Number(row[colMap.price || '']);
                        const typeRaw = colMap.type ? (row[colMap.type] || '').toString().toLowerCase() : '';
                        const ttype = typeRaw.includes('sell') ? 'sell' : 'buy';
                        const dateRaw = colMap.date ? (row[colMap.date] || '').toString() : '';
                        const date = dateRaw ? (new Date(dateRaw).toISOString()) : new Date().toISOString();
                        if (!symbol || !qty || !price) {
                          setImportErrors(prev => [...prev, { rowIndex, reason: 'Missing required fields (symbol/quantity/price)' }]);
                          continue;
                        }
                        addTransaction({ symbol, type: ttype as any, quantity: Math.abs(qty), price: Math.abs(price), currency: symbol.endsWith('.NS') ? 'INR' : 'USD', date });
                        imported++;
                      } catch (err:any) {
                        setImportErrors(prev => [...prev, { rowIndex, reason: String(err?.message || err) }]);
                      }
                    }
                    setImportProgress({ done: Math.min(rows.length, i + batch.length), total: rows.length });
                    // yield to event loop so UI updates and browser stays responsive
                    await new Promise(res => setTimeout(res, 12));
                  }
                  setIsImporting(false);
                  setImportProgress(null);
                  if (imported === 0) setCsvError('No valid rows found to import.');
                  else push({ message: `Imported ${imported} rows from CSV`, type: 'success' });
                }}>Import mapped</button>
              </div>
              {csvError && <div style={{color:'#ef4444', marginTop:8}}>{csvError}</div>}
              {csvCols && <div style={{marginTop:8}} className="muted">Detected columns: {csvCols.join(', ')}</div>}
              {csvPreview && (
                <div style={{marginTop:8}} className="card">
                  <strong>Preview (first {csvPreview.length} rows)</strong>
                  <div style={{marginTop:8}}>
                    <h4>Map columns</h4>
                    <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center'}}>
                      <label className="muted">Symbol
                        <select value={colMap?.symbol || ''} onChange={e => setColMap(m => ({ ...(m||{}), symbol: e.target.value || undefined }))}>
                          <option value="">--select--</option>
                          {csvCols?.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </label>
                      <label className="muted">Quantity
                        <select value={colMap?.quantity || ''} onChange={e => setColMap(m => ({ ...(m||{}), quantity: e.target.value || undefined }))}>
                          <option value="">--select--</option>
                          {csvCols?.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </label>
                      <label className="muted">Price
                        <select value={colMap?.price || ''} onChange={e => setColMap(m => ({ ...(m||{}), price: e.target.value || undefined }))}>
                          <option value="">--select--</option>
                          {csvCols?.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </label>
                      <label className="muted">Type (optional)
                        <select value={colMap?.type || ''} onChange={e => setColMap(m => ({ ...(m||{}), type: e.target.value || undefined }))}>
                          <option value="">--select--</option>
                          {csvCols?.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </label>
                      <label className="muted">Date (optional)
                        <select value={colMap?.date || ''} onChange={e => setColMap(m => ({ ...(m||{}), date: e.target.value || undefined }))}>
                          <option value="">--select--</option>
                          {csvCols?.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </label>
                    </div>
                  </div>
                  <div style={{overflowX:'auto', marginTop:8}}>
                    <table style={{width:'100%'}}>
                      <thead><tr>{Object.keys(csvPreview[0]).map((c:any)=>(<th key={c}>{c}</th>))}</tr></thead>
                      <tbody>
                        {csvPreview.map((r,i)=>(<tr key={i}>{Object.values(r).map((v:any,ii)=>(<td key={ii} style={{padding:'6px 8px'}}>{String(v)}</td>))}</tr>))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          </div>

          <aside>
            <section className="card">
              <h3>Connect accounts</h3>
              <p className="muted">Link your broker or import files to sync holdings automatically.</p>
              <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:8}}>
                <button className="btn" onClick={() => setShowGroww(true)}>Login to Groww</button>
                <button className="btn" onClick={() => setShowZerodha(true)}>Connect Zerodha (Kite)</button>
                <button className="btn" onClick={() => { fileRef.current?.click(); }}>Import Groww CSV</button>
              </div>
            </section>

            <section style={{marginTop:12}} className="card">
              <h4>Quick summary</h4>
              <div style={{marginTop:8}}>
                <div className="muted">Holdings: <strong>{hs.length}</strong></div>
                <div className="muted">Transactions: <strong>{portfolio.transactions.length}</strong></div>
              </div>
            </section>
          </aside>
        </div>

        <section style={{marginTop:18}}>
          <h3>Holdings</h3>
          {hs.length === 0 ? <div className="muted">No holdings yet</div> : (
            <table style={{width:'100%',marginTop:8}}>
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Quantity</th>
                  <th>Avg Cost</th>
                  <th>Market Price</th>
                  <th>Market Value</th>
                  <th>Unrealized P&L</th>
                </tr>
              </thead>
              <tbody>
                {hs.map((h:any) => (
                  <tr key={h.symbol}>
                    <td>{h.symbol}</td>
                    <td>{h.quantity}</td>
                    <td>{formatCurrency(h.avgCost, { currency: h.symbol.endsWith('.NS') ? 'INR' : 'USD' })}</td>
                    <td>{h.marketPrice ? formatCurrency(h.marketPrice, { currency: h.symbol.endsWith('.NS') ? 'INR' : 'USD' }) : '—'}</td>
                    <td>{h.marketValue ? formatCurrency(h.marketValue, { currency: h.symbol.endsWith('.NS') ? 'INR' : 'USD' }) : '—'}</td>
                    <td style={{color: h.unrealized && h.unrealized >=0 ? 'var(--success)' : 'var(--danger)'}}>{h.unrealized !== undefined ? formatCurrency(h.unrealized, { currency: h.symbol.endsWith('.NS') ? 'INR' : 'USD' }) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section style={{marginTop:18}}>
          <h3>Transactions</h3>
          <div className="card">
            <ul>
              {portfolio.transactions.map(t => (
                <li key={t.id}>{t.date.slice(0,10)} — {t.type.toUpperCase()} {t.quantity} {t.symbol} @ {formatCurrency(t.price, { currency: t.symbol.endsWith('.NS') ? 'INR' : 'USD' })}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}

export default PortfolioPage;
