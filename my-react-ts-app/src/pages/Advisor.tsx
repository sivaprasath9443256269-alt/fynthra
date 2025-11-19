import React, { useEffect, useState } from 'react';
import marketApi, { Instrument } from '../utils/marketApi';
import { askAI } from '../utils/ai';

const fmt = (v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 0 });

const Advisor: React.FC = () => {
  const [workIncome, setWorkIncome] = useState<number | ''>('');
  const [otherIncome, setOtherIncome] = useState<number | ''>('');
  const [expenses, setExpenses] = useState<number | ''>('');
  const [savings, setSavings] = useState<number | ''>('');
  const [expectedReturn, setExpectedReturn] = useState<number>(6);
  const [age, setAge] = useState<number | ''>('');
  const [horizon, setHorizon] = useState<number | ''>('');
  const [inflation, setInflation] = useState<number>(4);
  const [risk, setRisk] = useState<'conservative' | 'balanced' | 'growth'>('balanced');

  const [markets, setMarkets] = useState<{ stocks: Instrument[]; mutualFunds: Instrument[] }>({ stocks: [], mutualFunds: [] } as any);
  const [suggestionText, setSuggestionText] = useState<string | null>(null);
  const [stockSuggestions, setStockSuggestions] = useState<Instrument[]>([]);
  const [mfSuggestions, setMfSuggestions] = useState<Instrument[]>([]);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const LLM_ENABLED = Boolean((import.meta as any).env?.VITE_OPENAI_KEY || (import.meta as any).env?.VITE_AZURE_OPENAI_KEY);

  // persistence
  const INPUTS_KEY = 'advisor_inputs_v1';
  const SAVED_KEY = 'advisor_saved_plans_v1';

  type SavedPlan = {
    id: string;
    created: string;
    inputs: { workIncome: number; otherIncome: number; expenses: number; savings: number; risk: string; expectedReturn?: number; age?: number; horizon?: number; inflation?: number };
    suggestion: string | null;
    stocks: Instrument[];
    mfs: Instrument[];
  };
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const m = await marketApi.fetchMarkets();
        if (!mounted) return;
        setMarkets({ stocks: m.stocks, mutualFunds: m.mutualFunds });
      } catch (e) {
        // ignore
      }
    })();
    // load persisted inputs and saved plans
    try {
      const raw = localStorage.getItem(INPUTS_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj) {
              setWorkIncome(obj.workIncome ?? '');
              setOtherIncome(obj.otherIncome ?? '');
              setExpenses(obj.expenses ?? '');
              // load optional inputs
              setAge(obj.age ?? '');
              setHorizon(obj.horizon ?? '');
              setInflation(obj.inflation ?? 4);
              // we will compute savings and expectedReturn automatically below
              setRisk(obj.risk ?? 'balanced');
        }
      }
      const sp = localStorage.getItem(SAVED_KEY);
      if (sp) setSavedPlans(JSON.parse(sp));
    } catch (e) {}
    return () => { mounted = false; };
  }, []);

  // compute savings and expected return automatically from the three inputs and risk
  useEffect(() => {
    const wi = Number(workIncome) || 0;
    const oi = Number(otherIncome) || 0;
    const exp = Number(expenses) || 0;
    const autoSav = Math.max(0, wi + oi - exp);
    // update savings state to auto-calculated value
    setSavings(autoSav);
    // derive expected annual return from the inputs; accept optional horizonYears
    const computeExpectedReturnFromInputs = (work: number, other: number, expenses: number, savingsVal: number, horizonYears?: number) => {
      const totalIncome = (work || 0) + (other || 0);
      if (totalIncome <= 0) return 4; // fallback conservative
      const saveRatio = savingsVal / totalIncome;
      const expenseRatio = expenses / totalIncome;

      // base mapping by savings habit
      let ret = 5; // default conservative
      if (saveRatio >= 0.25) ret = 8;
      else if (saveRatio >= 0.15) ret = 7;
      else if (saveRatio >= 0.10) ret = 6;
      else ret = 5;

      // adjust moderately based on expense ratio (lower expenses -> modestly higher achievable return)
      if (expenseRatio < 0.4) ret += 0.5;
      else if (expenseRatio > 0.7) ret -= 0.5;

      // horizon discount: shorter horizons favor safety (reduce expected return)
      if (horizonYears && horizonYears > 0) {
        if (horizonYears <= 1) ret -= 2; // very short horizon
        else if (horizonYears <= 3) ret -= 1; // short horizon
      }

      // clamp between sensible bounds
      if (ret < 3) ret = 3;
      if (ret > 12) ret = 12;

      // round to 1 decimal for display
      return Math.round(ret * 10) / 10;
    };
    setExpectedReturn(computeExpectedReturnFromInputs(wi, oi, exp, autoSav, typeof horizon === 'number' && horizon > 0 ? horizon : undefined));
  }, [workIncome, otherIncome, expenses, risk, horizon]);

  function computeSuggestions() {
    const wi = Number(workIncome) || 0;
    const oi = Number(otherIncome) || 0;
    const exp = Number(expenses) || 0;
    // compute savings automatically if possible
    const autoSav = Math.max(0, wi + oi - exp);
    const sav = Number(savings) || autoSav;
    const totalIncome = wi + oi;
    const disposable = totalIncome - exp - sav;

    // Basic budgeting advice
    const notes: string[] = [];
    if (totalIncome <= 0) {
      notes.push('Enter your income values so I can suggest a plan.');
    } else {
      const saveRatio = totalIncome > 0 ? sav / totalIncome : 0;
      if (saveRatio < 0.1) notes.push('Your savings are low relative to income — consider increasing your savings to at least 10% of income.');
      else notes.push('Savings look reasonable relative to income.');

      if (disposable < 0) notes.push('Your expenses + savings exceed income — reduce discretionary expenses or increase income.');
      else if (disposable < totalIncome * 0.1) notes.push('Tight cashflow: disposable income is small — keep emergency fund cash and prefer safer allocations.');
      else notes.push('You have healthy disposable cashflow to consider investments.');
    }

    // Simple allocation heuristic based on risk and cashflow
    let equities = 40, debt = 40, cashPct = 20;
    if (risk === 'growth') { equities = 65; debt = 25; cashPct = 10; }
    else if (risk === 'balanced') { equities = 50; debt = 35; cashPct = 15; }
    else if (risk === 'conservative') { equities = 35; debt = 45; cashPct = 20; }

    if (totalIncome > 0 && (Number(savings) / totalIncome) >= 0.2) {
      // more aggressive if savings habit is strong
      equities = Math.min(80, equities + 5);
    }

    notes.push(`Recommended rough allocation: Equities ${equities}%, Debt ${debt}%, Cash ${cashPct}%.`);

    // Market-based picks (mock AI): pick top performing stocks and mutual funds by changePercent
    const topStocks = (markets.stocks || []).slice().sort((a, b) => (b.changePercent || 0) - (a.changePercent || 0)).slice(0, 5);
    const topMfs = (markets.mutualFunds || []).slice().sort((a, b) => (b.changePercent || 0) - (a.changePercent || 0)).slice(0, 5);

    // Suggest up to 3 stocks and 2 mutual funds
    setStockSuggestions(topStocks.slice(0, 3));
    setMfSuggestions(topMfs.slice(0, 2));

    // Suggest amounts — simple: allocate a portion of disposable
    const suggestAmount = Math.max(0, disposable);
    const equityAmt = Math.round((equities / 100) * suggestAmount);
    const debtAmt = Math.round((debt / 100) * suggestAmount);

    if (suggestAmount <= 0) notes.push('No spare cash to invest at the moment — focus on reducing expenses or increasing savings first.');
    else notes.push(`If you wish to invest now, consider starting with about ${fmt(equityAmt)} in equities and ${fmt(debtAmt)} in debt instruments from your disposable cash of ${fmt(suggestAmount)}.`);

    setSuggestionText(notes.join(' '));
  }

  // helper: projection of savings over years with annual return and annual deposits
  function projectSavings(monthlySavings: number, annualReturnPercent: number, years: number) {
    const r = annualReturnPercent / 100;
    const annualDeposit = monthlySavings * 12;
    // future value of a series (end of year deposits)
    let balance = 0;
    for (let y = 1; y <= years; y++) {
      balance = (balance + annualDeposit) * (1 + r);
    }
    return Math.round(balance);
  }

  // compute real (inflation-adjusted) annual return from nominal and inflation %
  function realReturnPercent(nominalPercent: number, inflationPercent: number) {
    const nom = 1 + nominalPercent / 100;
    const inf = 1 + inflationPercent / 100;
    const real = nom / inf - 1;
    return real * 100;
  }

  async function getAiExplanation() {
    setAiText(null);
    setAiLoading(true);
    try {
      const prompt = `User monthly inputs: workIncome=${workIncome||0}, otherIncome=${otherIncome||0}, expenses=${expenses||0}, savings=${savings||0}, risk=${risk}.\n\nCurrent recommendation: ${suggestionText || 'none'}.\n\nTop stock picks: ${stockSuggestions.map(s=>s.symbol+':'+s.price).join(', ')}.\nTop mutual funds: ${mfSuggestions.map(m=>m.symbol+':'+m.price).join(', ')}.\n\nProvide a concise, practical explanation and 3 actionable next steps for this user.`;
      const res = await askAI(prompt);
      setAiText(res);
    } finally {
      setAiLoading(false);
    }
  }

  // persist current inputs whenever they change
  useEffect(() => {
    try {
      const payload = { workIncome, otherIncome, expenses, savings, risk, expectedReturn, age, horizon, inflation };
      localStorage.setItem(INPUTS_KEY, JSON.stringify(payload));
    } catch (e) {}
  }, [workIncome, otherIncome, expenses, savings, risk, expectedReturn, age, horizon, inflation]);

  function saveCurrentPlan() {
    const plan: SavedPlan = {
      id: String(Date.now()),
      created: new Date().toISOString(),
      inputs: { workIncome: Number(workIncome) || 0, otherIncome: Number(otherIncome) || 0, expenses: Number(expenses) || 0, savings: Number(savings) || 0, risk, expectedReturn, age: typeof age === 'number' ? age : undefined, horizon: typeof horizon === 'number' ? horizon : undefined, inflation },
      suggestion: suggestionText,
      stocks: stockSuggestions,
      mfs: mfSuggestions,
    };
    const next = [plan, ...savedPlans].slice(0, 10);
    setSavedPlans(next);
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); } catch (e) {}
  }

  function restorePlan(id: string) {
    const p = savedPlans.find(s => s.id === id);
    if (!p) return;
    setWorkIncome(p.inputs.workIncome || '');
    setOtherIncome(p.inputs.otherIncome || '');
    setExpenses(p.inputs.expenses || '');
    setSavings(p.inputs.savings || '');
    setRisk(p.inputs.risk as any);
    setAge(p.inputs.age ?? '');
    setHorizon(p.inputs.horizon ?? '');
    setInflation(p.inputs.inflation ?? 4);
    if (p.inputs.expectedReturn) setExpectedReturn(p.inputs.expectedReturn);
    setSuggestionText(p.suggestion);
    setStockSuggestions(p.stocks || []);
    setMfSuggestions(p.mfs || []);
  }

  function deletePlan(id: string) {
    const next = savedPlans.filter(s => s.id !== id);
    setSavedPlans(next);
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); } catch (e) {}
  }

  // live compute when inputs change
  useEffect(() => { computeSuggestions(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [workIncome, otherIncome, expenses, savings, risk, markets.stocks.length]);

  return (
    <div className="container page">
      <h2>Advisor</h2>
      <p className="muted">Enter your incomes, expenses and savings to get a tailored suggestion and sample investments.</p>

      <div className="card" style={{display:'grid',gridTemplateColumns:'1fr 320px',gap:16}}>
        <div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <label className="muted">Work income (monthly)
              <input type="number" value={workIncome as any} onChange={e => setWorkIncome(e.target.value === '' ? '' : Number(e.target.value))} />
            </label>
            <label className="muted">Other income (monthly)
              <input type="number" value={otherIncome as any} onChange={e => setOtherIncome(e.target.value === '' ? '' : Number(e.target.value))} />
            </label>

            <label className="muted">Expenses (monthly)
              <input type="number" value={expenses as any} onChange={e => setExpenses(e.target.value === '' ? '' : Number(e.target.value))} />
            </label>
            <label className="muted">Savings (monthly)
              <input type="number" value={savings as any} readOnly title="Auto-calculated from income and expenses" />
            </label>

            <label className="muted">Risk profile
              <select value={risk} onChange={e => setRisk(e.target.value as any)}>
                <option value="conservative">Conservative</option>
                <option value="balanced">Balanced</option>
                <option value="growth">Growth</option>
              </select>
            </label>
            <label className="muted">Expected annual return (%)
              <input type="number" value={expectedReturn as any} readOnly title="Derived from risk profile and savings habit" />
            </label>
            <label className="muted">Horizon (years)
              <input type="number" value={horizon as any} onChange={e => setHorizon(e.target.value === '' ? '' : Number(e.target.value))} />
            </label>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr', gap:12, marginTop:8}}>
            <label className="muted">Age
              <input type="number" value={age as any} onChange={e => setAge(e.target.value === '' ? '' : Number(e.target.value))} />
            </label>
            <label className="muted">Inflation (%)
              <input type="number" value={inflation as any} onChange={e => setInflation(e.target.value === '' ? 0 : Number(e.target.value))} />
            </label>
          </div>

          <div style={{marginTop:12, display:'flex', gap:8}}>
            <button className="btn primary" onClick={computeSuggestions}>Refresh suggestions</button>
            <button className="btn" onClick={saveCurrentPlan}>Save suggestion</button>
            <button className="btn" onClick={getAiExplanation} disabled={!LLM_ENABLED || aiLoading}>{aiLoading ? 'Thinking…' : 'Get AI explanation'}</button>
          </div>
        </div>

        <aside>
          <div className="muted">Quick suggestions</div>
          <div className="card" style={{marginTop:8}}>
            {suggestionText ? <div>{suggestionText}</div> : <div className="muted">No suggestion yet.</div>}
            <div style={{marginTop:12}}>
              <h4>Savings summary</h4>
              <div>Monthly savings (auto): <strong>{fmt(Number(savings) || Math.max(0, (Number(workIncome)||0) + (Number(otherIncome)||0) - (Number(expenses)||0)))}</strong></div>
              <div>Annual savings (auto): <strong>{fmt((Number(savings) || Math.max(0, (Number(workIncome)||0) + (Number(otherIncome)||0) - (Number(expenses)||0))) * 12)}</strong></div>
              <div style={{marginTop:8}}>
                <h5>Projection (using expected return {expectedReturn}% p.a.)</h5>
                  <ul>
                    {[1,3,5,10].map(y => {
                      const monthly = Number(savings) || Math.max(0, (Number(workIncome)||0) + (Number(otherIncome)||0) - (Number(expenses)||0));
                      const nominal = projectSavings(monthly, expectedReturn, y);
                      const realPct = realReturnPercent(expectedReturn, inflation);
                      const real = projectSavings(monthly, realPct, y);
                      return (
                        <li key={y}>{y} year(s): <strong>{fmt(nominal)}</strong> (real / inflation-adjusted {fmt(real)} at {inflation}% inflation)</li>
                      );
                    })}
                  </ul>
              </div>
            </div>
            {aiText && (
              <div style={{marginTop:12, paddingTop:8, borderTop: '1px dashed rgba(0,0,0,0.04)'}}>
                <h4>AI explanation</h4>
                <div style={{whiteSpace:'pre-wrap'}}>{aiText}</div>
              </div>
            )}
          </div>

          <div style={{marginTop:12}}>
            <h4>Stock picks</h4>
            {stockSuggestions.length === 0 ? <div className="muted">Loading market data…</div> : (
              <ul>
                {stockSuggestions.map(s => (
                  <li key={s.symbol}><strong>{s.symbol}</strong> — {s.name} ({s.changePercent?.toFixed(2) ?? '0'}%) • {s.currency ? s.currency : ''} {s.price}</li>
                ))}
              </ul>
            )}
          </div>

          <div style={{marginTop:12}}>
            <h4>Mutual fund picks</h4>
            {mfSuggestions.length === 0 ? <div className="muted">Loading market data…</div> : (
              <ul>
                {mfSuggestions.map(m => (
                  <li key={m.symbol}><strong>{m.symbol}</strong> — {m.name} ({m.changePercent?.toFixed(2) ?? '0'}%) • {m.currency ? m.currency : ''} {m.price}</li>
                ))}
              </ul>
            )}
          </div>
          
          <div style={{marginTop:14}}>
            <h4>Saved plans</h4>
            {savedPlans.length === 0 ? <div className="muted">No saved plans.</div> : (
              <ul>
                {savedPlans.map(p => (
                  <li key={p.id} style={{marginBottom:8}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                      <div>
                        <strong>{new Date(p.created).toLocaleString()}</strong>
                        <div className="muted" style={{fontSize:12}}>{p.suggestion?.slice(0,120) ?? ''}</div>
                      </div>
                      <div style={{display:'flex',gap:8}}>
                        <button className="btn" onClick={() => restorePlan(p.id)}>Restore</button>
                        <button className="btn" onClick={() => deletePlan(p.id)}>Delete</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Advisor;
