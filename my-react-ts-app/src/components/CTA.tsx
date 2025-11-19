import React, { useState } from 'react';
import { useToast } from './ToastProvider';

const CTA: React.FC = () => {
    const [email, setEmail] = useState('');
       const { push } = useToast();
    return (
        <section className="cta container" id="contact">
            <h2>Ready to take the next step?</h2>
            <p className="muted">Join our list to get market insights and a free, no-pressure 15-minute planning call.</p>
            <div className="cta-form">
                <input aria-label="email" placeholder="you@domain.com" value={email} onChange={(e)=>setEmail(e.target.value)} />
                    <button className="btn primary" onClick={() => { if (email) { localStorage.setItem('pi_signup', email); push({ message: 'Thanks — saved locally for demo purposes', type: 'success' }); } }}>Get my checklist</button>
            </div>
        </section>
    );
};

export default CTA;
