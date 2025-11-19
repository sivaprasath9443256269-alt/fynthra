import React from 'react';

const Import: React.FC = () => (
  <div className="container page">
    <h2>Import</h2>
    <p className="muted">Upload CSV files to import transactions. We'll help map columns to the portfolio format.</p>
    <div className="card" style={{padding:24}}>
      <div style={{border:'2px dashed #e6edf8', padding:28, borderRadius:12, textAlign:'center'}}>
        <div className="muted">Drag & drop CSV here, or</div>
        <div style={{marginTop:12}}><button className="btn primary">Select file</button></div>
      </div>
    </div>
  </div>
);

export default Import;
