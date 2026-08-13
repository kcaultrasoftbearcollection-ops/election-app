import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login';
import MapPage from './pages/MapPage';
import Dashboard from './pages/Dashboard';
import 'leaflet/dist/leaflet.css';
import './index.css';

function Nav(){
  const token = localStorage.getItem('token');
  const displayName = localStorage.getItem('displayName');
  function logout(){
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('displayName');
    window.location.href = '/login';
  }
  return (
    <div style={{ display: 'flex', gap: 12, padding: 12, background: '#fff', borderBottom: '1px solid #eee' }}>
      <Link to="/map">Map</Link>
      <Link to="/dashboard">Dashboard</Link>
      <div style={{ marginLeft: 'auto' }}>{displayName ? <span style={{ marginRight: 12 }}>Signed in as {displayName}</span> : null}<button onClick={logout}>Sign out</button></div>
    </div>
  );
}

function App(){
  const token = localStorage.getItem('token');
  return (
    <BrowserRouter>
      {token && <Nav />}
      <Routes>
        <Route path="/login" element={<Login/>} />
        <Route path="/map" element={token ? <MapPage/> : <Navigate to="/login" />} />
        <Route path="/dashboard" element={token ? <Dashboard/> : <Navigate to="/login" />} />
        <Route path="/" element={<Navigate to="/map" />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App/>);
