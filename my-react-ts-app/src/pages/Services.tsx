import React, { useState } from 'react';
import usePortfolio from '../hooks/usePortfolio';
import { formatCurrency } from '../utils/currency';
import Hero from '../components/Hero';

const Services: React.FC = () => {
  const { holdings, holdingsWithMarket } = usePortfolio();
  const hs = holdingsWithMarket ? holdingsWithMarket() : holdings();

  const [lastReview, setLastReview] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<string | null>(null);

  const [riskProfile, setRiskProfile] = useState<'conservative'|'balanced'|'growth'>('balanced');
  const [suggestedAlloc, setSuggestedAlloc] = useState<{ equities:number; bonds:number; cash:number } | null>(null);

  const [taxNotes, setTaxNotes] = useState<string | null>(null);

  function runPortfolioReview() {
    const totalValue = hs.reduce((s:any,h:any) => s + (h.marketValue || 0), 0);
    const concentration = hs.slice().sort((a:any,b:any)=> (b.marketValue||0)-(a.marketValue||0))[0];
    const topPct = concentration && totalValue > 0 ? ((concentration.marketValue||0)/totalValue)*100 : 0;
    let notes = [] as string[];
    if (topPct > 40) notes.push(`High concentration: ${concentration.symbol} is ${topPct.toFixed(0)}% of portfolio.`);
    if (hs.length === 0) notes.push('No holdings detected — consider adding diversified ETFs or mutual funds.');
    setLastReview(new Date().toISOString());
    setReviewNotes(notes.length ? notes.join(' ') : 'Portfolio looks well diversified within given constraints.');
  }

  function runRoboAdvice() {
    let alloc = { equities: 60, bonds: 30, cash: 10 };
    if (riskProfile === 'conservative') alloc = { equities: 30, bonds: 50, cash: 20 };
    if (riskProfile === 'balanced') alloc = { equities: 50, bonds: 35, cash: 15 };
    if (riskProfile === 'growth') alloc = { equities: 70, bonds: 20, cash: 10 };
    setSuggestedAlloc(alloc);
  }

  function runTaxPlanning() {
    const notes = [] as string[];
    if (hs.length === 0) notes.push('No holdings found — consider tax-efficient funds (index funds, tax-saving mutual funds)');
    notes.push('Consider harvesting losses to offset capital gains (subject to local tax rules).');
    setTaxNotes(notes.join(' '));
  }

  return (
    <div>
      <Hero title="Services — Smarter investing, simplified" subtitle="Portfolio reviews, robo-advice and tax-aware planning" />
      <div className="container services page">
        <h2>Services</h2>
        <p className="muted">Tailored services to help you reach your financial goals.</p>

        <section className="service-card" style={{marginTop:12}}>
          <div style={{display:'flex',gap:12,alignItems:'center'}}>
            <div className="service-icon">📊</div>
            <div style={{flex:1}}>
              <h3>Portfolio Review</h3>
              <p className="muted">Periodic portfolio health checks and rebalancing suggestions.</p>
              <div style={{marginTop:8}}>
                <button className="btn" onClick={runPortfolioReview}>Run Review</button>
                {lastReview && <div className="muted" style={{marginTop:8}}>Last review: {lastReview.slice(0,19).replace('T',' ')}</div>}
                {reviewNotes && <div style={{marginTop:8}} className="card"><strong>Notes</strong><div style={{marginTop:6}}>{reviewNotes}</div></div>}
              </div>
            </div>
          </div>
        </section>

        <section className="service-card" style={{marginTop:12}}>
          <div style={{display:'flex',gap:12,alignItems:'center'}}>
            <div className="service-icon">🤖</div>
            <div style={{flex:1}}>
              <h3>Robo Advice</h3>
              <p className="muted">Rule-based allocation suggestions based on your risk profile.</p>
              <div style={{marginTop:8, display:'flex', gap:8, alignItems:'center'}}>
                <label className="muted">Risk profile
                  <select value={riskProfile} onChange={e => setRiskProfile(e.target.value as any)} style={{marginLeft:8}}>
                    <option value="conservative">Conservative</option>
                    <option value="balanced">Balanced</option>
                    <option value="growth">Growth</option>
                  </select>
                </label>
                <button className="btn" onClick={runRoboAdvice}>Suggest Allocation</button>
              </div>
              {suggestedAlloc && (
                <div className="card" style={{marginTop:8}}>
                  <strong>Suggested Allocation</strong>
                  <div style={{marginTop:6}}>
                    Equities: {suggestedAlloc.equities}% — Bonds: {suggestedAlloc.bonds}% — Cash: {suggestedAlloc.cash}%
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="service-card" style={{marginTop:12}}>
          <div style={{display:'flex',gap:12,alignItems:'center'}}>
            <div className="service-icon">📁</div>
            <div style={{flex:1}}>
              <h3>Tax Planning</h3>
              <p className="muted">Basic tax-aware advice for investments and withdrawals.</p>
              <div style={{marginTop:8}}>
                <button className="btn" onClick={runTaxPlanning}>Get Tax Notes</button>
                {taxNotes && <div className="card" style={{marginTop:8}}><strong>Tax guidance</strong><div style={{marginTop:6}}>{taxNotes}</div></div>}
              </div>
            </div>
          </div>
        </section>

        <section className="service-card" style={{marginTop:18}}>
          <h3>Calculators</h3>
          <p className="muted">Common investment calculators to help plan contributions, goals and taxes.</p>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginTop:12}}>
            <div className="card" style={{padding:12}}>
              <strong>Lumpsum / CAGR</strong>
              <LumpsumCalculator />
            </div>

            <div className="card" style={{padding:12}}>
              <strong>SIP Future Value</strong>
              <SipFutureCalculator />
            </div>

            <div className="card" style={{padding:12}}>
              <strong>SIP Required for Goal</strong>
              <SipRequiredCalculator />
            </div>

            <div className="card" style={{padding:12}}>
              <strong>Retirement Planner (basic)</strong>
              <RetirementCalculator />
            </div>

            <div className="card" style={{padding:12, gridColumn:'1 / -1'}}>
              <strong>Capital Gains Estimator</strong>
              <CapitalGainsCalculator />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Services;

// calculators below
function parseNumber(v:any, fallback = 0) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }

function LumpsumCalculator() {
  const [pv, setPv] = useState<number>(10000);
  const [rate, setRate] = useState<number>(8);
  const [years, setYears] = useState<number>(5);
  const fv = pv * Math.pow(1 + rate/100, years);
  const cagr = Math.pow(fv / pv, 1/years) - 1;
  return (
    <div style={{marginTop:8}}>
      <div style={{display:'flex',gap:8,alignItems:'center'}}>
        <label>Present value <input type="number" value={pv} onChange={e=>setPv(parseNumber(e.target.value,0))} /></label>
        <label>Rate % <input type="number" value={rate} onChange={e=>setRate(parseNumber(e.target.value,0))} /></label>
        <label>Years <input type="number" value={years} onChange={e=>setYears(parseNumber(e.target.value,0))} /></label>
      </div>
      <div style={{marginTop:8}}>Future value: <strong>{formatCurrency(fv)}</strong> — CAGR: <strong>{(cagr*100).toFixed(2)}%</strong></div>
    </div>
  );
}

function SipFutureCalculator() {
  const [monthly, setMonthly] = useState<number>(5000);
  const [rate, setRate] = useState<number>(12);
  const [years, setYears] = useState<number>(10);
  const r = rate/100/12;
  const n = years*12;
  const fv = monthly * (Math.pow(1+r,n)-1)/r * (1+r);
  return (
    <div style={{marginTop:8}}>
      <div style={{display:'flex',gap:8,alignItems:'center'}}>
        <label>Monthly SIP <input type="number" value={monthly} onChange={e=>setMonthly(parseNumber(e.target.value))} /></label>
        <label>Rate % <input type="number" value={rate} onChange={e=>setRate(parseNumber(e.target.value))} /></label>
        <label>Years <input type="number" value={years} onChange={e=>setYears(parseNumber(e.target.value))} /></label>
      </div>
      <div style={{marginTop:8}}>Future value: <strong>{formatCurrency(fv)}</strong></div>
    </div>
  );
}

function SipRequiredCalculator() {
  const [goal, setGoal] = useState<number>(1000000);
  const [rate, setRate] = useState<number>(12);
  const [years, setYears] = useState<number>(10);
  const r = rate/100/12;
  const n = years*12;
  const denom = (Math.pow(1+r,n)-1)/r * (1+r);
  const sip = denom > 0 ? goal / denom : 0;
  return (
    <div style={{marginTop:8}}>
      <div style={{display:'flex',gap:8,alignItems:'center'}}>
        <label>Goal amount <input type="number" value={goal} onChange={e=>setGoal(parseNumber(e.target.value))} /></label>
        <label>Rate % <input type="number" value={rate} onChange={e=>setRate(parseNumber(e.target.value))} /></label>
        <label>Years <input type="number" value={years} onChange={e=>setYears(parseNumber(e.target.value))} /></label>
      </div>
      <div style={{marginTop:8}}>Required monthly SIP: <strong>{formatCurrency(sip)}</strong></div>
    </div>
  );
}

function RetirementCalculator() {
  const [age, setAge] = useState<number>(30);
  const [retireAt, setRetireAt] = useState<number>(60);
  const [annualSpending, setAnnualSpending] = useState<number>(300000);
  const withdrawalRate = 0.04;
  const required = annualSpending / withdrawalRate;
  return (
    <div style={{marginTop:8}}>
      <div style={{display:'flex',gap:8,alignItems:'center'}}>
        <label>Current age <input type="number" value={age} onChange={e=>setAge(parseNumber(e.target.value))} /></label>
        <label>Retire at <input type="number" value={retireAt} onChange={e=>setRetireAt(parseNumber(e.target.value))} /></label>
        <label>Annual spending <input type="number" value={annualSpending} onChange={e=>setAnnualSpending(parseNumber(e.target.value))} /></label>
      </div>
      <div style={{marginTop:8}}>Estimated required retirement corpus: <strong>{formatCurrency(required)}</strong></div>
    </div>
  );
}

function CapitalGainsCalculator() {
  const [buyPrice, setBuyPrice] = useState<number>(1000);
  const [sellPrice, setSellPrice] = useState<number>(1500);
  const [quantity, setQuantity] = useState<number>(10);
  const [holdingDays, setHoldingDays] = useState<number>(200);
  const gain = (sellPrice - buyPrice) * quantity;
  const isLong = holdingDays >= 365;
  const taxRate = isLong ? 0.10 : 0.15;
  const tax = Math.max(0, gain) * taxRate;
  return (
    <div style={{marginTop:8}}>
      <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
        <label>Buy price <input type="number" value={buyPrice} onChange={e=>setBuyPrice(parseNumber(e.target.value))} /></label>
        <label>Sell price <input type="number" value={sellPrice} onChange={e=>setSellPrice(parseNumber(e.target.value))} /></label>
        <label>Quantity <input type="number" value={quantity} onChange={e=>setQuantity(parseNumber(e.target.value))} /></label>
        <label>Holding days <input type="number" value={holdingDays} onChange={e=>setHoldingDays(parseNumber(e.target.value))} /></label>
      </div>
      <div style={{marginTop:8}}>Gain: <strong>{formatCurrency(gain)}</strong> — Estimated tax ({isLong ? 'long-term' : 'short-term'}): <strong>{formatCurrency(tax)}</strong></div>
    </div>
  );
}



