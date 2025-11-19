import { useEffect } from 'react';

export default function useBodyScrollLock(enabled: boolean) {
  useEffect(() => {
    const original = document.body.style.overflow;
    if (enabled) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = original || '';
    }
    return () => { document.body.style.overflow = original || ''; };
  }, [enabled]);
}
