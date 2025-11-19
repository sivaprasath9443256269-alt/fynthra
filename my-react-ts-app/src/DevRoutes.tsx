import React, { useEffect } from 'react';
import ToastDemo from './components/ToastDemo';

export default function DevRoutes({ open }: { open: boolean }) {
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 9999, background: 'rgba(255,255,255,0.92)', padding: 12, borderRadius: 8, boxShadow: '0 10px 30px rgba(0,0,0,0.12)' }}>
      <h4 style={{ margin: 0, marginBottom: 8 }}>Dev Toasts</h4>
      <ToastDemo />
      <div style={{ marginTop: 8, fontSize: 12, color: '#444' }}>Shortcuts: Ctrl+Alt+1=Info, 2=Success, 3=Error</div>
    </div>
  );
}
