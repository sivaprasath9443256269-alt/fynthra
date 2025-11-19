import React, { createContext, useContext, useState, useCallback } from 'react';

type Toast = { id: string; message: string; type?: 'info' | 'success' | 'error'; leaving?: boolean };

const ToastContext = createContext<{ push: (t: Omit<Toast, 'id' | 'leaving'>) => void; dismiss: (id: string) => void } | null>(null);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, 'id' | 'leaving'>) => {
    const id = Math.random().toString(36).slice(2,9);
    const toast: Toast = { id, ...t, leaving: false };
    setToasts(prev => [...prev, toast]);
    // auto-dismiss with exit animation
  const visibleMs = 2800;
    setTimeout(() => {
      // remove immediately since animations are disabled
      setToasts(prev => prev.filter(x => x.id !== id));
    }, visibleMs);
  }, []);

  // expose push globally in dev (used by global keyboard shortcuts)
  try {
    if (typeof window !== 'undefined' && (import.meta as any)?.env?.MODE !== 'production') {
      (window as any).__pushToast__ = push;
    }
  } catch (e) {
    // ignore in environments where import.meta isn't available
  }

  const dismiss = useCallback((id: string) => {
    // remove immediately since animations are disabled
    setToasts(prev => prev.filter(x => x.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ push, dismiss }}>
      {children}
      <div aria-live="polite" className="toast-viewport">
        {toasts.map((t, i) => {
          const ariaLive = t.type === 'error' ? 'assertive' : 'polite';
          return (
              <div
                key={t.id}
                className={`toast ${t.type || 'info'}`}
                {...(t.type === 'error' ? { role: 'alert', 'aria-atomic': 'true' } : { role: 'status', 'aria-live': ariaLive, 'aria-atomic': 'true' })}
              >
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>
                <div style={{flex:1,paddingRight:8}}>{t.message}</div>
                <button aria-label="Dismiss notification" className="toast-close" onClick={() => dismiss(t.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dismiss(t.id); } }}>
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastProvider;
