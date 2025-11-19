import React, { useState, useEffect } from 'react';

type UserData = {
  income: number;
  expenses: number;
  age: number;
  goals: string;
};

const STORAGE_KEY = 'fyntra:userData';

const DataInput: React.FC = () => {
  const [income, setIncome] = useState('');
  const [expenses, setExpenses] = useState('');
  const [age, setAge] = useState('');
  const [goals, setGoals] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserData;
        setIncome(parsed.income?.toString() ?? '');
        setExpenses(parsed.expenses?.toString() ?? '');
        setAge(parsed.age?.toString() ?? '');
        setGoals(parsed.goals ?? '');
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const u: UserData = {
      income: Number(income) || 0,
      expenses: Number(expenses) || 0,
      age: Number(age) || 0,
      goals: goals || '',
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      // best effort only
      alert('Unable to save data in this browser.');
    }
  };

  return (
    <div className="page data-input-page">
      <div className="container">
        <h1>Personal data</h1>
        <p className="muted">Provide income, expenses, age and financial goals for tailored advice.</p>
        <form onSubmit={onSubmit} style={{maxWidth:540, marginTop:16}}>
          <div style={{display:'grid', gap:8}}>
            <input placeholder="Monthly income" value={income} onChange={e => setIncome(e.target.value)} />
            <input placeholder="Monthly expenses" value={expenses} onChange={e => setExpenses(e.target.value)} />
            <input placeholder="Age" value={age} onChange={e => setAge(e.target.value)} />
            <textarea placeholder="Goals (short notes)" value={goals} onChange={e => setGoals(e.target.value)} />
            <div style={{display:'flex', gap:8, alignItems:'center'}}>
              <button className="btn primary" type="submit">Save</button>
              {saved && <span style={{marginLeft:8, color:'#0a0'}}>Saved ✓</span>}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DataInput;
