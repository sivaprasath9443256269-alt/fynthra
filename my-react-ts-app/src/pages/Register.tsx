import React from 'react';

const Register: React.FC = () => {
  return (
    <div className="page register-page">
      <div className="container">
        <h1>Create account</h1>
        <p className="muted">Sign up to save your portfolio and preferences.</p>
        <form style={{maxWidth:420, marginTop:16}}>
          <div style={{display:'flex', flexDirection:'column', gap:8}}>
            <input placeholder="Full name" />
            <input placeholder="Email" type="email" />
            <input placeholder="Password" type="password" />
            <div style={{display:'flex', gap:8}}>
              <button type="submit" className="btn primary">Create account</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
