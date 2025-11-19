import React from 'react';
import { useToast } from './ToastProvider';

export function triggerInfo(push: (t:any)=>void){ push({ message: 'This is an info toast', type: 'info' }); }
export function triggerSuccess(push: (t:any)=>void){ push({ message: 'Success! Your changes were saved.', type: 'success' }); }
export function triggerError(push: (t:any)=>void){ push({ message: 'Error: something went wrong', type: 'error' }); }

export default function ToastDemo() {
  const { push } = useToast();
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <button className="btn" onClick={() => triggerInfo(push)}>Info Toast</button>
      <button className="btn primary" onClick={() => triggerSuccess(push)}>Success Toast</button>
      <button className="btn" style={{ background: 'linear-gradient(90deg,#ef4444,#fb7185)', color: 'white' }} onClick={() => triggerError(push)}>Error Toast</button>
    </div>
  );
}
