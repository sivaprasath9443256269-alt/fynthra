import React from 'react';
import useWatchlist from '../hooks/useWatchlist';

type Props = {
    onNavigate?: (view: 'home' | 'dashboard' | 'markets' | 'watchlist' | 'portfolio' | 'profile' | 'login' | 'register' | 'datainput' | 'admin' | 'contact' | 'alerts' | 'goals' | 'import' | 'advisor') => void;
    currentView?: 'home' | 'dashboard' | 'markets' | 'watchlist' | 'portfolio' | 'profile' | 'login' | 'register' | 'datainput' | 'admin' | 'contact' | 'alerts' | 'goals' | 'import' | 'advisor';
};

const Header: React.FC<Props> = ({ onNavigate, currentView = 'home' }) => {
    const watch = useWatchlist();
    return (
        <header className="header">
            <div className="container header-inner">
                <div className="logo-mark">
                    <div className="logo-badge">F</div>
                    <div>
                        <div className="brand">Fyntra</div>
                        <div className="muted" style={{fontSize:12}}>Personal Investment</div>
                    </div>
                </div>

                                <nav className="nav">
                                                            <button onClick={() => onNavigate?.('home')} style={{background:'transparent', border:'none', cursor:'pointer', fontWeight: currentView==='home'?800:600}}>Home</button>
                                                            <button onClick={() => onNavigate?.('dashboard')} style={{background:'transparent', border:'none', cursor:'pointer', fontWeight: currentView==='dashboard'?800:600, marginLeft:8}}>Dashboard</button>
                                                            
                                                            <button onClick={() => onNavigate?.('watchlist')} style={{background:'transparent', border:'none', cursor:'pointer', fontWeight: currentView==='watchlist'?800:600}}>Watchlist</button>
                                                            <button onClick={() => onNavigate?.('portfolio')} style={{background:'transparent', border:'none', cursor:'pointer', fontWeight: currentView==='portfolio'?800:600}}>Portfolio</button>
                                                            {/* Services removed from navigation */}
                                                            <button onClick={() => onNavigate?.('contact')} className="btn primary">Get a Consultation</button>
                                                            <button onClick={() => onNavigate?.('advisor')} style={{background:'transparent', border:'none', cursor:'pointer', marginLeft:8, fontWeight: currentView==='advisor'?800:600}}>Advisor</button>
                                                            <button onClick={() => onNavigate?.('markets')} style={{background:'transparent', border:'none', cursor:'pointer', fontWeight: currentView==='markets'?800:600}}>Markets</button>
                                                            <button onClick={() => onNavigate?.('profile')} style={{background:'transparent', border:'none', cursor:'pointer', marginLeft:8}}>Profile</button>
                                        {currentView !== 'home' && (
                                            <div className="watchlist-badge" title="Watchlist">
                                                <span className="star">★</span>
                                                <span className="count">{watch.list.length}</span>
                                            </div>
                                        )}
                                </nav>
            </div>
        </header>
    );
};

export default Header;