import React, { useEffect, useState } from 'react';
import getUid from '../utils/getUid';

const KiteCallback: React.FC = () => {
  const [status, setStatus] = useState<'idle'|'sending'|'ok'|'error'>('idle');
  const [message, setMessage] = useState<string>('Waiting for Kite response...');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const request_token = params.get('request_token');
    const statusParam = params.get('status');
    if (!request_token) {
      setStatus('error');
      setMessage('Missing request_token in the URL.');
      return;
    }

  const uid = getUid();
    if (!uid) {
      setStatus('error');
      setMessage('No user id available in session or storage. Cannot complete Kite connection.');
      return;
    }

    const send = async () => {
      setStatus('sending');
      try {
        const base = (import.meta as any).env?.VITE_MARKET_API || '/api';
        const res = await fetch(base + '/connect/kite/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ request_token, uid })
        });
        const data = await res.json();
        if (!res.ok) {
          setStatus('error');
          setMessage(data?.message || JSON.stringify(data));
          return;
        }
        setStatus('ok');
        setMessage('Kite connected successfully.');
        // push user back to home after a short delay
        setTimeout(() => {
          try { window.history.pushState({}, '', '/'); } catch (e) {}
          window.location.reload();
        }, 1200);
      } catch (err: any) {
        setStatus('error');
        setMessage(err?.message || String(err));
      }
    };
    send();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Kite Connect</h2>
      <p>Status: <strong>{status}</strong></p>
      <p>{message}</p>
    </div>
  );
};

export default KiteCallback;
