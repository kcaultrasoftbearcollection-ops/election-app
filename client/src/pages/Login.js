import React, { useState } from 'react';
import axios from 'axios';

const roleProfiles = {
  civilian: {
    label: 'Civilian voter',
    username: 'civilian',
    password: 'password',
    description: 'Explore your constituency, candidates, and party information in plain language.'
  },
  government: {
    label: 'Government user',
    username: 'government',
    password: 'password',
    description: 'Review constituency and election data across the wider dashboard.'
  }
};

export default function Login(){
  const [role, setRole] = useState('civilian');
  const [username, setUsername] = useState(roleProfiles.civilian.username);
  const [password, setPassword] = useState(roleProfiles.civilian.password);
  const [error, setError] = useState('');

  const apiBase = process.env.REACT_APP_API_URL || window.location.origin.replace(/:3000$/, ':5000');

  function handleRoleChange(nextRole){
    const profile = roleProfiles[nextRole];
    setRole(nextRole);
    setUsername(profile.username);
    setPassword(profile.password);
    setError('');
  }

  async function submit(e){
    e.preventDefault();
    try{
      const res = await axios.post(`${apiBase}/api/auth/login`, { username, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userRole', res.data.role || role);
      localStorage.setItem('displayName', res.data.displayName || roleProfiles[role].label);
      window.location.href = '/map';
    }catch(err){
      setError(err.response?.data?.error || 'Login failed');
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f4f8fb', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 480, background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)' }}>
        <h2 style={{ marginTop: 0 }}>Election information portal</h2>
        <p style={{ color: '#475569', marginTop: -4 }}>Choose the experience that matches your role and sign in.</p>

        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          {Object.entries(roleProfiles).map(([value, profile]) => {
            const active = role === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => handleRoleChange(value)}
                style={{
                  flex: 1,
                  border: active ? '2px solid #2563eb' : '1px solid #d4dce7',
                  background: active ? '#eff6ff' : '#fff',
                  borderRadius: 10,
                  padding: '10px 12px',
                  textAlign: 'left',
                  cursor: 'pointer'
                }}
              >
                <strong>{profile.label}</strong>
                <div style={{ fontSize: '0.9rem', color: '#475569', marginTop: 4 }}>{profile.description}</div>
              </button>
            );
          })}
        </div>

        <form onSubmit={submit}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 600 }}>Username</label>
            <input value={username} onChange={e => setUsername(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 600 }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '10px 12px', border: 0, borderRadius: 8, background: '#2563eb', color: '#fff', cursor: 'pointer' }}>Sign in</button>
          {error && <div style={{ color: '#b91c1c', marginTop: 12 }}>{error}</div>}
        </form>
      </div>
    </div>
  );
}
