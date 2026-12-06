import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FaHeartbeat,
  FaBars,
  FaTimes,
  FaUserCircle,
  FaSignOutAlt,
  FaTachometerAlt,
} from 'react-icons/fa';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    navigate('/login', { replace: true });
    await logout();
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'patient') return '/patient/dashboard';
    if (user.role === 'doctor') return '/doctor/dashboard';
    if (['admin', 'receptionist'].includes(user.role)) return '/admin/dashboard';
    return '/';
  };

  const navLinkStyle = ({ isActive }) => ({
    fontWeight: isActive ? '600' : '500',
    color: isActive ? '#0f766e' : '#334155',
    borderBottom: isActive ? '2px solid #0d9488' : '2px solid transparent',
    padding: '0.25rem 0',
  });

  return (
    <header
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        position: 'sticky',
        top: 0,
        zIndex: 200,
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '72px',
        }}
      >
        {/* Brand Logo */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              backgroundColor: '#0d9488',
              color: '#ffffff',
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-hidden="true"
          >
            <FaHeartbeat size={20} />
          </div>
          <div>
            <span
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.25rem',
                fontWeight: '700',
                letterSpacing: '-0.02em',
                color: '#0f172a',
              }}
            >
              CarePulse
            </span>
            <span
              style={{
                fontSize: '0.6875rem',
                display: 'block',
                color: '#0f766e',
                fontWeight: '700',
                letterSpacing: '0.06em',
                marginTop: '-3px',
              }}
            >
              CLINIC &amp; HEALTHCARE
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.75rem',
          }}
          className="desktop-nav"
        >
          <NavLink to="/" end style={navLinkStyle}>
            Home
          </NavLink>
          <NavLink to="/about" style={navLinkStyle}>
            About Us
          </NavLink>
          <NavLink to="/services" style={navLinkStyle}>
            Services
          </NavLink>
          <NavLink to="/doctors" style={navLinkStyle}>
            Doctors
          </NavLink>
        </nav>

        {/* Auth Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }} className="desktop-auth">
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link to={getDashboardLink()} className="btn btn-primary btn-sm">
                <FaTachometerAlt aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  color: '#1e293b',
                }}
              >
                <FaUserCircle color="#0f766e" size={16} aria-hidden="true" />
                <span style={{ fontWeight: '600' }}>{user.name.split(' ')[0]}</span>
                <span
                  style={{
                    fontSize: '0.6875rem',
                    textTransform: 'uppercase',
                    backgroundColor: '#0f766e',
                    color: '#ffffff',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontWeight: '700',
                  }}
                >
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-secondary btn-sm btn-icon"
                title="Log out"
                aria-label="Log out"
              >
                <FaSignOutAlt />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register &amp; Book
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            width: '40px',
            height: '40px',
            fontSize: '1.125rem',
            color: '#334155',
            cursor: 'pointer',
            display: 'none',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          className="mobile-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            padding: '1rem 1.5rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.875rem',
          }}
        >
          <NavLink to="/" end onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: '500', color: '#0f172a' }}>
            Home
          </NavLink>
          <NavLink to="/about" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: '500', color: '#0f172a' }}>
            About Us
          </NavLink>
          <NavLink to="/services" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: '500', color: '#0f172a' }}>
            Services
          </NavLink>
          <NavLink to="/doctors" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: '500', color: '#0f172a' }}>
            Doctors
          </NavLink>
          <hr style={{ border: 'none', borderTop: '1px solid #e2e8f0' }} />
          {isAuthenticated ? (
            <>
              <Link
                to={getDashboardLink()}
                className="btn btn-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Go to Dashboard ({user.role})
              </Link>
              <button
                type="button"
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="btn btn-secondary"
              >
                Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link
                to="/login"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav, .desktop-auth { display: none !important; }
          .mobile-toggle { display: inline-flex !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
