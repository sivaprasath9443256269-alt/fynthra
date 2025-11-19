import React from 'react';

const Dashboard: React.FC = () => {
  return (
    <div className="page dashboard-page">
      <div className="container">
        <h1>Dashboard</h1>
        <p className="muted">Overview and quick links to your accounts, portfolio and watchlist.</p>

        <div style={{display:'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16, marginTop:16}}>
          <div className="card">
            <h3>Portfolio</h3>
            <p className="muted">Holdings summary and quick actions.</p>
          </div>
          <div className="card">
            <h3>Watchlist</h3>
            <p className="muted">Recent movers and saved symbols.</p>
          </div>
          <div className="card">
            <h3>Markets</h3>
            <p className="muted">Live market snapshot.</p>
          </div>
          <div className="card">
            <h3>Activity</h3>
            <p className="muted">Recent orders, imports and alerts.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
