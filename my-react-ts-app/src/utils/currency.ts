// currency helpers: support optional conversion from USD to INR and formatting

export async function getUsdToInrRate(): Promise<number> {
  const envRate = import.meta.env.VITE_USD_INR_RATE as string | undefined;
  const allowFetch = (import.meta.env.VITE_CONVERT_USD_TO_INR as string | undefined) === '1';
  if (envRate) {
    const parsed = parseFloat(envRate);
    if (!isNaN(parsed)) return parsed;
  }
  if (allowFetch) {
    try {
      const res = await fetch('https://api.exchangerate.host/latest?base=USD&symbols=INR');
      const j = await res.json();
      if (j && j.rates && j.rates.INR) return Number(j.rates.INR);
    } catch (e) { /* ignore */ }
  }
  // fallback rate
  return 83.5;
}

// Synchronous format helper. It will look for a saved profile in localStorage
// to decide whether to display INR or USD. If INR is selected it uses the
// env var VITE_USD_INR_RATE (if present) or a sensible fallback rate.
export function formatCurrency(value: number, opts?: { currency?: 'USD' | 'INR'; rate?: number }): string {
  // determine currency preference: opts -> stored profile -> env -> USD
  const stored = (() => {
    try {
      const raw = localStorage.getItem('fyntra_profile_v1');
      if (!raw) return null;
      return JSON.parse(raw) as { currency?: string } | null;
    } catch (e) {
      return null;
    }
  })();

  const envCurrency = (import.meta.env.VITE_DISPLAY_CURRENCY as string | undefined) || undefined;
  const currency = opts?.currency || (stored && (stored.currency as 'USD' | 'INR')) || (envCurrency as 'USD' | 'INR') || 'USD';

  if (currency.toUpperCase() === 'INR') {
    // choose rate: opts.rate -> env -> fallback
    const envRate = import.meta.env.VITE_USD_INR_RATE as string | undefined;
    const rate = opts?.rate ?? (envRate ? parseFloat(envRate) : undefined) ?? 83.5;
    const inr = value * rate;
    try {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(inr);
    } catch (e) {
      return `₹${inr.toFixed(2)}`;
    }
  }

  // default USD formatting
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  } catch (e) {
    return `$${value.toFixed(2)}`;
  }
}
