import { useEffect, RefObject } from 'react';

export default function useParallax(ref: RefObject<HTMLElement> | null, intensity = 12) {
  useEffect(() => {
    if (!ref || !ref.current) return;
    const el = ref.current;
    const handler = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      el.style.transform = `translateX(${x * intensity}px)`;
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, [ref, intensity]);
}
