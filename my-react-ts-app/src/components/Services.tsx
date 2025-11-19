import React from 'react';

const Icon = ({ label }: { label: string }) => (
    <div className="service-icon" aria-hidden>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2v20" stroke="#0b1220" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="12" cy="8" r="2" fill="var(--accent-2)" />
        </svg>
    </div>
);

const Services: React.FC = () => {
    const items = [
        {title: 'Financial Planning', desc: 'Goal-based plans and cashflow modeling.'},
        {title: 'Portfolio Management', desc: 'Diversified portfolios tailored to your risk profile.'},
        {title: 'Retirement Planning', desc: 'Path to a comfortable retirement with tax-aware strategies.'},
    ];

    return (
        <section id="services" className="services container">
            <h2>What we do</h2>
            <p className="muted">Tailored services designed for long-term growth and tax-efficient outcomes.</p>
            <div className="services-grid">
                {items.map((it) => (
                    <div className="service-card" key={it.title}>
                        <Icon label={it.title} />
                        <div>
                            <h3>{it.title}</h3>
                            <p className="muted">{it.desc}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Services;
