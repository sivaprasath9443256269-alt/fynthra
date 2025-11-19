import React from 'react';

const Login: React.FC = () => {
  return (
    <div className="page login-page">
      <div className="container">
        <h1>Sign in</h1>
        <p className="muted">Enter your credentials to access your account.</p>
        <form style={{maxWidth:420, marginTop:16}}>
          <div style={{display:'flex', flexDirection:'column', gap:8}}>
            <input placeholder="Email" type="email" />
            <input placeholder="Password" type="password" />
            <div style={{display:'flex', gap:8}}>
              <button type="submit" className="btn primary">Sign in</button>
              <button type="button" className="btn" style={{background:'transparent'}}>Forgot?</button>
            </div>
          </div>
        </form>
        <div style={{maxWidth:420, marginTop:12}}>
          <hr />
          <div style={{display:'flex', gap:8, marginTop:12}}>
            <button
              className="btn"
              onClick={async () => {
                try {
                  const base = (import.meta as any).env?.VITE_MARKET_API || '/api';
                  const r = await fetch(base + '/auth/google/url');
                  const j = await r.json();
                  if (j && j.url) {
                    window.location.href = j.url;
                  } else {
                    alert('Failed to get google url');
                  }
                } catch (e) {
                  alert('Error starting Google sign-in');
                }
              }}
            >Sign in with Google</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
