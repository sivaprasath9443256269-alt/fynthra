import React, { useEffect, useState } from 'react';

const GoogleCallback: React.FC = () => {
  const [status, setStatus] = useState<'idle'|'processing'|'ok'|'error'>('idle');
  const [message, setMessage] = useState<string>('Waiting for Google response...');

  useEffect(() => {
    const run = async () => {
      setStatus('processing');
      try {
        // try fragment first (#token=...)
        const frag = window.location.hash || '';
        const fragParams = new URLSearchParams(frag.replace(/^#/, ''));
        let token = fragParams.get('token');

        // fallback: query param
        if (!token) {
          const qs = new URLSearchParams(window.location.search);
          token = qs.get('token');
        }

        if (!token) {
          setStatus('error');
          setMessage('No token found in URL fragment or query.');
          return;
        }

        // store token for dev usage
        try { localStorage.setItem('token', token); } catch (e) { /* ignore */ }

        // fetch profile
        const base = (import.meta as any).env?.VITE_MARKET_API || '/api';
        const res = await fetch(base + '/auth/me', { headers: { Authorization: `Bearer ${token}` } });
        const data = await res.json();
        if (!res.ok) {
          setStatus('error');
          setMessage(data?.error || JSON.stringify(data));
          return;
        }

        setStatus('ok');
        setMessage(`Signed in as ${data.user?.email || data.user?.displayName || 'unknown'}`);

        // notify app of profile change
        try { window.dispatchEvent(new CustomEvent('fyntra:profile-changed')); } catch (e) {}

        // redirect into app
        setTimeout(() => {
          try { window.history.pushState({}, '', '/dashboard'); } catch (e) {}
          window.location.reload();
        }, 900);
      } catch (err: any) {
        setStatus('error');
        setMessage(err?.message || String(err));
      }
    };
    run();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Google Sign-in</h2>
      <p>Status: <strong>{status}</strong></p>
      <p>{message}</p>
    </div>
  );
};

export default GoogleCallback;
