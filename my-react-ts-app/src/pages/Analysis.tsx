import React, { useEffect, useState } from 'react';

type UserData = {
  income: number;
  expenses: number;
  age: number;
  goals: string;
};

const STORAGE_KEY = 'fyntra:userData';

function computeMetrics(data: UserData | null) {
  if (!data) return null;
  const income = Math.max(0, data.income || 0);
  const expenses = Math.max(0, data.expenses || 0);
  const age = Math.max(0, data.age || 0);
  const disposable = income > 0 ? Math.max(0, income - expenses) : 0;
  const savingsRatio = income > 0 ? disposable / income : 0;

  // simple age factor: younger => higher risk tolerance
  let ageFactor = 0;
  if (age < 30) ageFactor = 1;
  else if (age >= 50) ageFactor = -1;

  // score roughly between 0-10
  const score = Math.max(0, Math.min(10, savingsRatio * 10 + ageFactor * 2));
  let riskLevel = 'Low';
  if (score >= 7) riskLevel = 'High';
  else if (score >= 4) riskLevel = 'Medium';

  // derive save vs invest recommendation
  let savePercent = 50;
  if (savingsRatio <= 0.1) savePercent = 70;
  else if (savingsRatio <= 0.25) savePercent = 50;
  else if (savingsRatio <= 0.4) savePercent = 35;
  else savePercent = 25;
  const investPercent = 100 - savePercent;

  return {
    income,
    expenses,
    age,
    disposable,
    savingsRatio,
    score,
    riskLevel,
    savePercent,
    investPercent,
    goals: data.goals || '',
  };
}

const Analysis: React.FC = () => {
  const [data, setData] = useState<UserData | null>(null);
  const [metrics, setMetrics] = useState<ReturnType<typeof computeMetrics> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserData;
        setData(parsed);
        setMetrics(computeMetrics(parsed));
      } else {
        setData(null);
        setMetrics(null);
      }
    } catch (e) {
      setData(null);
      setMetrics(null);
    }
  }, []);

  const refresh = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as UserData) : null;
      setData(parsed);
      setMetrics(computeMetrics(parsed));
    } catch (e) {
      setData(null);
      setMetrics(null);
    }
  };

  const goEdit = () => {
    try { window.history.pushState({}, '', '/datainput'); } catch {};
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <div className="page analysis-page">
      <div className="container">
        <h1>Analysis & Recommendations</h1>
        <p className="muted">Risk profile, save vs invest ratio and suggested allocations.</p>

        {!metrics ? (
          <div style={{marginTop:16}}>
            <p className="muted">No personal data found. Please provide your income, expenses and goals.</p>
            <div style={{display:'flex', gap:8}}>
              <button className="btn primary" onClick={goEdit}>Add data</button>
              <button className="btn" onClick={refresh}>Refresh</button>
            </div>
          </div>
        ) : (
          <div style={{display:'grid', gridTemplateColumns: '1fr 1fr', gap:12, marginTop:16}}>
            <div className="card">
              <h3>Risk level</h3>
              <p className="muted">{metrics.riskLevel} (score: {metrics.score.toFixed(1)})</p>
              <p>Age: {metrics.age}</p>
              <p>Monthly income: ₹{metrics.income}</p>
              <p>Monthly expenses: ₹{metrics.expenses}</p>
              <p>Disposable: ₹{metrics.disposable}</p>
            </div>
            <div className="card">
              <h3>Save vs Invest</h3>
              <p className="muted">Recommended split</p>
              <p style={{fontSize:18, fontWeight:700}}>{metrics.savePercent}% save / {metrics.investPercent}% invest</p>
              <p style={{marginTop:8}} className="muted">Savings ratio: {(metrics.savingsRatio*100).toFixed(1)}%</p>
              <div style={{display:'flex', gap:8, marginTop:12}}>
                <button className="btn" onClick={refresh}>Recompute</button>
                <button className="btn primary" onClick={goEdit}>Edit data</button>
              </div>
            </div>

            <div className="card" style={{gridColumn:'1 / -1'}}>
              <h3>Goals</h3>
              <p className="muted">{metrics.goals || '—'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analysis;
