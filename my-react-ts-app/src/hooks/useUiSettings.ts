import { useState } from 'react';

type UiSettings = {
  tiltEnabled: boolean;
  tiltIntensity: number;
};

const KEY = 'fyntra_ui_settings_v1';

export default function useUiSettings() {
  const read = (): UiSettings => {
    try { const raw = localStorage.getItem(KEY); if (!raw) return { tiltEnabled: true, tiltIntensity: 8 }; return JSON.parse(raw); } catch { return { tiltEnabled: true, tiltIntensity: 8 }; }
  };
  const [state, setState] = useState<UiSettings>(() => {
    if (typeof window === 'undefined') return { tiltEnabled: true, tiltIntensity: 8 };
    return read();
  });

  const update = (patch: Partial<UiSettings>) => {
    const next = { ...state, ...patch };
    setState(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  return { settings: state, update };
}
