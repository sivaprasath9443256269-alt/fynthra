import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="footer">
            <div className="container footer-inner">
                <div>© {new Date().getFullYear()} Personal Investment</div>
            </div>
        </footer>
    );
};

export default Footer;
