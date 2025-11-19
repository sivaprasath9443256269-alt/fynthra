import React, { useState, useEffect } from 'react';

const CALC_STORAGE = 'fyntra:homeCalculator';

const Calculator: React.FC = () => {
    const [mode, setMode] = useState<'lumpsum'|'sip'>('lumpsum');
    const [principal, setPrincipal] = useState('10000');
    const [monthly, setMonthly] = useState('1000');
    const [rate, setRate] = useState('8');
    const [years, setYears] = useState('5');

    const [errors, setErrors] = useState<{[k:string]: string}>({});

        const toNum = (s: string) => Number(s.toString().replace(/[^0-9.\-]/g, '')) || 0;

        // load saved values on mount
        useEffect(() => {
            try {
                const raw = localStorage.getItem(CALC_STORAGE);
                if (raw) {
                    const parsed = JSON.parse(raw) as Partial<Record<string,string>> & {mode?: 'lumpsum'|'sip'};
                    if (parsed.mode) setMode(parsed.mode);
                    if (parsed.principal) setPrincipal(parsed.principal);
                    if (parsed.monthly) setMonthly(parsed.monthly);
                    if (parsed.rate) setRate(parsed.rate);
                    if (parsed.years) setYears(parsed.years);
                }
            } catch (e) {
                // ignore
            }
        }, []);

        // persist values whenever they change
        useEffect(() => {
            try {
                const toSave = { mode, principal, monthly, rate, years };
                localStorage.setItem(CALC_STORAGE, JSON.stringify(toSave));
            } catch (e) {}
        }, [mode, principal, monthly, rate, years]);

    const getValidationErrors = () => {
        const next: {[k:string]: string} = {};
        const p = toNum(principal);
        const m = toNum(monthly);
        const r = Number(rate);
        const y = Number(years);
        if (p < 0) next.principal = 'Amount cannot be negative';
        if (m < 0) next.monthly = 'Amount cannot be negative';
        if (isNaN(r) || r < 0) next.rate = 'Rate must be 0 or positive';
        if (!Number.isFinite(y) || isNaN(y) || y < 0 || Math.round(y) !== y) next.years = 'Years must be a non-negative whole number';
        return next;
    };

    const validate = () => {
        const next = getValidationErrors();
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const computeLumpsum = () => {
        // don't call setState during render; use getValidationErrors to check validity
        const v = getValidationErrors();
        if (Object.keys(v).length) return null;
        const P = toNum(principal);
        const r = toNum(rate) / 100;
        const n = Math.max(0, Math.round(Number(years) || 0));
        return P * Math.pow(1 + r, n || 0);
    };

    const computeSIP = () => {
        const v = getValidationErrors();
        if (Object.keys(v).length) return null;
        const c = toNum(monthly);
        const rAnnual = toNum(rate) / 100;
        const r = rAnnual / 12;
        const n = Math.max(0, Math.round(Number(years) || 0)) * 12;
        if (r === 0) return c * n;
        return c * ( (Math.pow(1 + r, n) - 1) / r );
    };

    const fv = mode === 'lumpsum' ? computeLumpsum() : computeSIP();

    // total invested: for lumpsum it's the principal, for SIP it's monthly * months
    const totalInvest = (() => {
        const p = toNum(principal);
        const m = toNum(monthly);
        const y = Math.max(0, Math.round(Number(years) || 0));
        return mode === 'lumpsum' ? p : m * (y * 12);
    })();

    const fmt = (v: number | null) => v == null ? '—' : v.toLocaleString(undefined, {maximumFractionDigits:0});

    const handleChange = (setter: (v:string)=>void) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setter(e.target.value);
        // validate on change
        setTimeout(validate, 0);
    };

    return (
        <div>
            <div style={{display:'flex', gap:8, marginBottom:8}}>
                <button className={mode==='lumpsum'? 'btn primary' : 'btn'} onClick={() => { setMode('lumpsum'); setErrors({}); }}>Lumpsum</button>
                <button className={mode==='sip'? 'btn primary' : 'btn'} onClick={() => { setMode('sip'); setErrors({}); }}>SIP</button>
            </div>

            {mode === 'lumpsum' ? (
                <div style={{display:'grid', gap:8}}>
                    <label style={{fontSize:12}}>Lumpsum amount (₹)</label>
                    <input type="number" min="0" step="1" placeholder="e.g. 10000" value={principal} onChange={handleChange(setPrincipal)} />
                    {errors.principal && <div style={{color:'crimson', fontSize:12}}>{errors.principal}</div>}

                    <label style={{fontSize:12}}>Annual return (%)</label>
                    <input type="number" min="0" step="0.1" placeholder="e.g. 8" value={rate} onChange={handleChange(setRate)} />
                    {errors.rate && <div style={{color:'crimson', fontSize:12}}>{errors.rate}</div>}

                    <label style={{fontSize:12}}>Years</label>
                    <input type="number" min="0" step="1" placeholder="e.g. 5" value={years} onChange={handleChange(setYears)} />
                    {errors.years && <div style={{color:'crimson', fontSize:12}}>{errors.years}</div>}

                    <div style={{fontSize:12, color:'#6b7280'}}></div>
                </div>
            ) : (
                <div style={{display:'grid', gap:8}}>
                    <label style={{fontSize:12}}>Monthly contribution (₹)</label>
                    <input type="number" min="0" step="1" placeholder="e.g. 1000" value={monthly} onChange={handleChange(setMonthly)} />
                    {errors.monthly && <div style={{color:'crimson', fontSize:12}}>{errors.monthly}</div>}

                    <label style={{fontSize:12}}>Annual return (%)</label>
                    <input type="number" min="0" step="0.1" placeholder="e.g. 12" value={rate} onChange={handleChange(setRate)} />
                    {errors.rate && <div style={{color:'crimson', fontSize:12}}>{errors.rate}</div>}

                    <label style={{fontSize:12}}>Years</label>
                    <input type="number" min="0" step="1" placeholder="e.g. 10" value={years} onChange={handleChange(setYears)} />
                    {errors.years && <div style={{color:'crimson', fontSize:12}}>{errors.years}</div>}

                    <div style={{fontSize:12, color:'#6b7280'}}></div>
                </div>
            )}

            <div style={{marginTop:12, display:'flex', gap:16, alignItems:'center', justifyContent:'space-between'}}>
                <div style={{flex:1}}>
                    <div className="muted">Estimated future value</div>
                    <div style={{fontSize:20, fontWeight:800}}>₹ {fmt(fv)}</div>
                </div>

                <div style={{flex:'0 0 auto', textAlign:'right'}}>
                    <div className="muted">Total invested</div>
                    <div style={{fontSize:16, fontWeight:600}}>₹ {fmt(totalInvest)}</div>
                </div>
            </div>
        </div>
    );
};
import Hero from '../components/Hero';
import Services from '../components/Services';
import CTA from '../components/CTA';
import Footer from '../components/Footer';
import MarketTicker from '../components/MarketTicker';

const Home: React.FC = () => {
    return (
        <main>
                        <Hero />

                        <section className="container">
                            <div style={{display:'flex',gap:20,alignItems:'center',justifyContent:'space-between'}}>
                                <div style={{flex:1}}>
                                    <h2>Why Fyntra?</h2>
                                    <p className="muted">Personal investment guidance with a clean, data-first experience. Track markets, build a portfolio, and get simple advice tailored to your risk profile.</p>
                                </div>
                                <div style={{width:420}} className="card">
                                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                                        <div>
                                            <div className="muted">Portfolio value</div>
                                            <div className="large">{ /* placeholder value */ } ₹12,430.00</div>
                                        </div>
                                        <div style={{textAlign:'right'}}>
                                            <div className="muted">24h change</div>
                                            <div style={{color:'var(--success)', fontWeight:800}}>+1.8%</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <MarketTicker />

            {/* Calculator section (only on Home) */}
            <section className="container">
                <div style={{display:'flex', gap:20, alignItems:'center'}}>
                    <div style={{flex:1}}>
                        <h2>SIP calculator</h2>
                
                    </div>
                    <div style={{width:420}} className="card">
                        <Calculator />
                    </div>
                </div>
            </section>

                        <CTA />
                        <Footer />
        </main>
    );
};

export default Home;