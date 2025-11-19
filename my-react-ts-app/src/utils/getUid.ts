export default function getUid(allowPrompt = false): string | null {
  // 1) global set by app
  try {
    const g = (window as any).__USER_UID__;
    if (g && typeof g === 'string' && g.length > 0) return g;
  } catch (e) {}

  // 2) localStorage key 'uid'
  try {
    const s = localStorage.getItem('uid');
    if (s && s.length > 0) return s;
  } catch (e) {}

  // 3) fallback prompt for demos/tests
  if (allowPrompt) {
    try {
      const p = window.prompt('Enter your user id (demo):', 'demo-user');
      if (p && p.length > 0) return p;
    } catch (e) {}
  }

  return null;
}
