import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';

export function Navbar() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <span className="brand-badge" aria-hidden="true">OH</span>
          <div>
            <h1 className="brand-title">SSU OrgHub</h1>
            <p className="brand-subtitle">CICT Bulan Campus — React + Firebase</p>
          </div>
        </div>
        <nav className="primary-nav" aria-label="Primary Navigation">
          <ul>
            <li><NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Dashboard</NavLink></li>
            <li><NavLink to="/members" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Members</NavLink></li>
            <li><NavLink to="/events" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Events</NavLink></li>
            <li><NavLink to="/announcements" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Announcements</NavLink></li>
            <li><NavLink to="/register" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Register</NavLink></li>
            <li>
              <button
                type="button"
                className="theme-toggle"
                onClick={() => setDark((d) => !d)}
                aria-label="Toggle dark mode"
                title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {dark ? '☀️' : '🌙'}
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
