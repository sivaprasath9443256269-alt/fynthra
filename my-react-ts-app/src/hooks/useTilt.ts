import { useEffect, RefObject } from 'react';

export default function useTilt(ref: RefObject<HTMLElement> | null, enabled = true, intensity = 8) {
  useEffect(() => {
    if (!enabled || !ref || !ref.current) return;
    // disable on touch devices
    if (typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0)) return;
    const el = ref.current;
    let w = el.offsetWidth;
    let h = el.offsetHeight;
    const onMove = (ev: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const rx = ((y / h) - 0.5) * intensity; // rotateX
      const ry = ((x / w) - 0.5) * -intensity; // rotateY
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
    };
    const onLeave = () => { el.style.transform = ''; };
    window.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', () => { w = el.offsetWidth; h = el.offsetHeight; });
    return () => { window.removeEventListener('mousemove', onMove); el.removeEventListener('mouseleave', onLeave); };
  }, [ref, enabled, intensity]);
}
