import React, { useEffect } from 'react';

// Accounts page removed — redirecting to home
const Accounts: React.FC = () => {
  useEffect(() => {
    try { window.history.pushState({}, '', '/'); } catch {};
    window.location.replace('/');
  }, []);
  return null;
};

export default Accounts;
