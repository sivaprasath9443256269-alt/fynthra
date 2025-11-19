import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Home from './pages/Home';
import Markets from './pages/Markets';
import Watchlist from './pages/Watchlist';
import Portfolio from './pages/Portfolio';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
// Services page removed
import Contact from './pages/Contact';
import Alerts from './pages/Alerts';
import Goals from './pages/Goals';
import Import from './pages/Import';
import Advisor from './pages/Advisor';
import Login from './pages/Login';
import Register from './pages/Register';
import DataInput from './pages/DataInput';
import Admin from './pages/Admin';
import KiteCallback from './pages/KiteCallback';
import GoogleCallback from './pages/GoogleCallback';
import './styles/index.css';
import { ToastProvider } from './components/ToastProvider';
import DevRoutes from './DevRoutes';
import { triggerInfo, triggerSuccess, triggerError } from './components/ToastDemo';
import InstrumentDetail from './pages/InstrumentDetail';

type View = 'home' | 'dashboard' | 'markets' | 'watchlist' | 'portfolio' | 'profile' | 'login' | 'register' | 'datainput' | 'admin' | 'contact' | 'alerts' | 'goals' | 'import' | 'advisor' | 'instrument' | 'kitecallback' | 'googlecallback';

const App: React.FC = () => {
  const [view, setView] = useState<View>(() => {
    // initialize from the current path
    const p = window.location.pathname.replace(/\/$/, '');
    if (p === '' || p === '/') return 'home';
  if (p === '/dashboard') return 'dashboard';
  if (p === '/login') return 'login';
  if (p === '/register') return 'register';
  if (p === '/datainput') return 'datainput';
  if (p === '/admin') return 'admin';
  if (p === '/markets') return 'markets';
    if (p === '/watchlist') return 'watchlist';
    if (p === '/portfolio') return 'portfolio';
    if (p === '/profile') return 'profile';
  // services route removed
    
  if (p === '/contact') return 'contact';
    if (p === '/alerts') return 'alerts';
    if (p === '/goals') return 'goals';
    if (p === '/import') return 'import';
  if (p === '/advisor') return 'advisor';
  if (p === '/kite-callback') return 'kitecallback';
  if (p === '/auth/google/callback') return 'kitecallback';
    return 'home';
  });
  // small state to force re-render when profile changes
  const [, setProfileTick] = useState(0);

  useEffect(() => {
    const onProfile = () => setProfileTick(t => t + 1);
    window.addEventListener('fyntra:profile-changed', onProfile as EventListener);
    return () => window.removeEventListener('fyntra:profile-changed', onProfile as EventListener);
  }, []);
  // dev-only hotkeys
  const [devOpen, setDevOpen] = useState(false);
  const [instrumentSymbol, setInstrumentSymbol] = useState<string | null>(null);
  useEffect(() => {
    // only enable dev hotkeys in non-production
    const isDev = (import.meta as any)?.env?.MODE !== 'production';
    if (!isDev) return;
    const onKey = (e: KeyboardEvent) => {
      // Ctrl+Shift+D opens the dev panel
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') { setDevOpen(o => !o); }
      // Ctrl+Alt+1/2/3 - quick trigger toasts
      if (e.ctrlKey && e.altKey && e.key === '1') { triggerInfo((window as any).__pushToast__); }
      if (e.ctrlKey && e.altKey && e.key === '2') { triggerSuccess((window as any).__pushToast__); }
      if (e.ctrlKey && e.altKey && e.key === '3') { triggerError((window as any).__pushToast__); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // helper to navigate to a view and push state
  const navigateTo = (v: View) => {
    setView(v);
    let path = '/';
    switch (v) {
  case 'login': path = '/login'; break;
  case 'register': path = '/register'; break;
  case 'datainput': path = '/datainput'; break;
  case 'admin': path = '/admin'; break;
      case 'dashboard': path = '/dashboard'; break;
      case 'markets': path = '/markets'; break;
      case 'watchlist': path = '/watchlist'; break;
      case 'portfolio': path = '/portfolio'; break;
      case 'profile': path = '/profile'; break;
  // services removed
      
      case 'contact': path = '/contact'; break;
      case 'alerts': path = '/alerts'; break;
      case 'goals': path = '/goals'; break;
      case 'import': path = '/import'; break;
      case 'advisor': path = '/advisor'; break;
      case 'instrument': path = instrumentSymbol ? `/instrument/${encodeURIComponent(instrumentSymbol)}` : '/markets'; break;
      case 'home':
      default: path = '/';
    }
    try { window.history.pushState({}, '', path); } catch (e) {}
  };

  useEffect(() => {
    const onPop = () => {
      const p = window.location.pathname.replace(/\/$/, '');
      // instrument detail route
      if (p.startsWith('/instrument/')) {
        const sym = decodeURIComponent(p.replace('/instrument/', ''));
        setInstrumentSymbol(sym || null);
        setView('instrument');
        return;
      }
      if (p === '' || p === '/') setView('home');
      else if (p === '/markets') setView('markets');
      else if (p === '/watchlist') setView('watchlist');
      else if (p === '/portfolio') setView('portfolio');
  else if (p === '/profile') setView('profile');
  else if (p === '/dashboard') setView('dashboard');
  else if (p === '/login') setView('login');
  else if (p === '/register') setView('register');
  else if (p === '/datainput') setView('datainput');
  else if (p === '/admin') setView('admin');
  // services removed
      
      else if (p === '/contact') setView('contact');
      else if (p === '/alerts') setView('alerts');
      else if (p === '/goals') setView('goals');
      else if (p === '/import') setView('import');
      else if (p === '/advisor') setView('advisor');
      else if (p === '/kite-callback' || p === '/auth/google/callback') setView('kitecallback');
      else setView('home');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // helper for other components to navigate directly to an instrument page
  useEffect(() => {
    (window as any).navigateToInstrument = (sym?: string | null) => {
      if (!sym) return;
      setInstrumentSymbol(sym);
      setView('instrument');
      try { window.history.pushState({}, '', `/instrument/${encodeURIComponent(sym)}`); } catch (e) {}
    };
    return () => { try { delete (window as any).navigateToInstrument; } catch {} };
  }, []);

  return (
    <ToastProvider>
    <div>
  <Header onNavigate={(v: View) => navigateTo(v)} currentView={view === 'instrument' ? 'markets' : (view === 'kitecallback' || view === 'googlecallback' ? 'home' : view)} />
  <DevRoutes open={devOpen} />
  {view === 'home' ? <Home />
  : view === 'dashboard' ? <Dashboard />
  : view === 'kitecallback' ? <KiteCallback />
  : view === 'googlecallback' ? <GoogleCallback />
  : view === 'login' ? <Login />
  : view === 'register' ? <Register />
  : view === 'datainput' ? <DataInput />
  : view === 'admin' ? <Admin />
  : view === 'markets' ? <Markets />
  : view === 'watchlist' ? <Watchlist />
  : view === 'portfolio' ? <Portfolio />
  : view === 'profile' ? <Profile />
  : view === 'contact' ? <Contact />
  : view === 'advisor' ? <Advisor />
  : view === 'alerts' ? <Alerts />
  : view === 'goals' ? <Goals />
  : view === 'instrument' ? <InstrumentDetail symbol={instrumentSymbol} />
  : <Import />}
    </div>
    </ToastProvider>
  );
};

export default App;