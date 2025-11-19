import React from 'react';

const Goals: React.FC = () => (
  <div className="container page">
    <h2>Goals</h2>
    <p className="muted">Define savings and investment goals and track progress.</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:12,marginTop:12}}>
      <div className="card">
        <h3>Retirement</h3>
        <div className="muted">Goal: ₹ 50,00,000</div>
        <div style={{marginTop:10}}>Progress: <strong>₹ 8,50,000</strong></div>
      </div>
      <div className="card">
        <h3>Child Education</h3>
        <div className="muted">Goal: ₹ 15,00,000</div>
        <div style={{marginTop:10}}>Progress: <strong>₹ 1,20,000</strong></div>
      </div>
    </div>
  </div>
);

export default Goals;
