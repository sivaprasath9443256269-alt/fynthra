import React from 'react';

const Contact: React.FC = () => (
  <div className="container page">
    <h2>Contact</h2>
    <p className="muted">Schedule a free consultation or send us a message.</p>
    <div className="card" style={{maxWidth:720}}>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
        <input placeholder="Full name" />
        <input placeholder="Email" />
        <input placeholder="Phone (optional)" />
        <select><option>Consultation</option><option>Support</option></select>
      </div>
      <textarea placeholder="Brief message" style={{width:'100%',marginTop:12}} rows={4}></textarea>
      <div style={{marginTop:12,display:'flex',justifyContent:'flex-end'}}><button className="btn primary">Send Message</button></div>
    </div>
  </div>
);

export default Contact;
