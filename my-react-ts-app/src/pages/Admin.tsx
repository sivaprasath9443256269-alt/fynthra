import React from 'react';

const Admin: React.FC = () => {
  return (
    <div className="page admin-page">
      <div className="container">
        <h1>Admin</h1>
        <p className="muted">User and system management (admin only).</p>
        <div style={{display:'grid', gap:12, marginTop:16}}>
          <div className="card">
            <h3>Users</h3>
            <p className="muted">Manage users and data exports.</p>
          </div>
          <div className="card">
            <h3>Settings</h3>
            <p className="muted">System settings and feature flags.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
