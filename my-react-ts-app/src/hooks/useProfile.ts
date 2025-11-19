import { useState, useEffect } from 'react';

export type RiskProfile = 'conservative' | 'balanced' | 'growth';

export type UserProfile = {
  name: string;
  riskProfile: RiskProfile;
  currency: 'USD' | 'INR';
};

const STORAGE_KEY = 'fyntra_profile_v1';

const defaultProfile: UserProfile = {
  name: '',
  riskProfile: 'balanced',
  currency: 'USD',
};

export default function useProfile() {
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserProfile) : defaultProfile;
    } catch (e) {
      return defaultProfile;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      // dispatch a small event so other parts of the app can react immediately
      try { window.dispatchEvent(new CustomEvent('fyntra:profile-changed', { detail: profile })); } catch (e) { /* ignore */ }
    } catch (e) {
      // ignore
    }
  }, [profile]);

  const update = (next: Partial<UserProfile>) => setProfile(p => ({ ...p, ...next }));
  const reset = () => setProfile(defaultProfile);

  return { profile, update, reset } as const;
}
