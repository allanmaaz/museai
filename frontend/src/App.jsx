import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import Confirmation from './pages/Confirmation';
import CrowdMap from './pages/CrowdMap';
import MyRoute from './pages/MyRoute';
import AdminDashboard from './pages/AdminDashboard';
import ExhibitManager from './pages/ExhibitManager';

function Sidebar({ isAdmin, setIsAdmin }) {
  const navigate = useNavigate();
  const location = useLocation();

  const visitorLinks = [
    { path: '/', icon: '🤖', label: 'AI Booking' },
    { path: '/crowd', icon: '🗺️', label: 'Live Map' },
    { path: '/route', icon: '🧭', label: 'My Route' },
  ];

  const adminLinks = [
    { path: '/admin', icon: '📊', label: 'Dashboard' },
    { path: '/admin/exhibits', icon: '🏛️', label: 'Exhibits' },
  ];

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ marginBottom: '32px', paddingLeft: '4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
          <span style={{ fontSize: '1.6rem' }}>🏛️</span>
          <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.35rem', color: 'var(--teal)' }}>MuseAI</span>
        </div>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', paddingLeft: '36px' }}>Smart Museum Assistant</p>
      </div>

      {/* Role Toggle */}
      <div style={{
        display: 'flex', gap: '4px', marginBottom: '24px',
        background: 'var(--bg-card)', borderRadius: '10px', padding: '4px',
        border: '1px solid var(--border)'
      }}>
        <button onClick={() => { setIsAdmin(false); navigate('/'); }}
          style={{
            flex: 1, padding: '7px', borderRadius: '7px', border: 'none',
            cursor: 'pointer', fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.8rem',
            background: !isAdmin ? 'var(--teal)' : 'transparent',
            color: !isAdmin ? '#080c18' : 'var(--text-muted)',
            transition: 'var(--transition)'
          }}>Visitor</button>
        <button onClick={() => { setIsAdmin(true); navigate('/admin'); }}
          style={{
            flex: 1, padding: '7px', borderRadius: '7px', border: 'none',
            cursor: 'pointer', fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.8rem',
            background: isAdmin ? 'var(--gold)' : 'transparent',
            color: isAdmin ? '#080c18' : 'var(--text-muted)',
            transition: 'var(--transition)'
          }}>Admin</button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1 }}>
        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px', paddingLeft: '14px' }}>
          {isAdmin ? 'Management' : 'Visitor'}
        </p>
        {(isAdmin ? adminLinks : visitorLinks).map(link => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/' || link.path === '/admin'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom info */}
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--green)', boxShadow: '0 0 8px var(--green)', animation: 'pulse-glow 2s ease infinite' }} />
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Museum Open</span>
        </div>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>10:00 AM – 8:00 PM</p>
      </div>
    </aside>
  );
}

function BgOrbs() {
  return (
    <div className="bg-orbs">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
    </div>
  );
}

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);

  return (
    <BrowserRouter>
      <BgOrbs />
      <div className="app-layout">
        <Sidebar isAdmin={isAdmin} setIsAdmin={setIsAdmin} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/confirmation/:id" element={<Confirmation />} />
            <Route path="/crowd" element={<CrowdMap />} />
            <Route path="/route" element={<MyRoute />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/exhibits" element={<ExhibitManager />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
