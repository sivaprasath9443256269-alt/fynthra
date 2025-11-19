import { useEffect, useState } from 'react';
import feed from '../utils/marketFeedClient';

export type Alert = {
  id: string;
  symbol: string;
  operator: 'gt' | 'lt';
  price: number;
  active: boolean;
};

const STORAGE = 'fyntra_alerts_v1';

export default function useAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>(() => {
    try { const raw = localStorage.getItem(STORAGE); return raw ? JSON.parse(raw) as Alert[] : []; } catch (e) { return []; }
  });

  useEffect(() => { localStorage.setItem(STORAGE, JSON.stringify(alerts)); }, [alerts]);

  useEffect(() => {
    const unsub = feed.subscribe((u) => {
      alerts.forEach(a => {
        if (!a.active) return;
        if (u.symbol !== a.symbol) return;
        if (a.operator === 'gt' && u.price > a.price) {
          window.dispatchEvent(new CustomEvent('fyntra:alert-triggered', { detail: { alert: a, update: u } }));
        }
        if (a.operator === 'lt' && u.price < a.price) {
          window.dispatchEvent(new CustomEvent('fyntra:alert-triggered', { detail: { alert: a, update: u } }));
        }
      });
    });
    return () => unsub();
  }, [alerts]);

  const add = (a: Omit<Alert, 'id'>) => {
    const next: Alert = { id: String(Date.now()) + Math.random().toString(36).slice(2,6), ...a } as Alert;
    setAlerts(prev => [next, ...prev]);
    return next;
  };
  const remove = (id: string) => setAlerts(prev => prev.filter(p => p.id !== id));
  const toggle = (id: string) => setAlerts(prev => prev.map(p => p.id===id ? { ...p, active: !p.active } : p));

  return { alerts, add, remove, toggle } as const;
}
