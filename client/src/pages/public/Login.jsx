import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import {
  FaSignInAlt,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaUser,
  FaUserMd,
  FaUserTie,
  FaExclamationCircle,
  FaChevronDown,
  FaChevronUp,
} from 'react-icons/fa';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      if (from) {
        navigate(from, { replace: true });
      } else {
        if (user.role === 'patient') navigate('/patient/dashboard');
        else if (user.role === 'doctor') navigate('/doctor/dashboard');
        else if (['admin', 'receptionist'].includes(user.role)) navigate('/admin/dashboard');
        else navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem 1.5rem',
          backgroundColor: '#f8fafc',
        }}
      >
        <div style={{ width: '100%', maxWidth: '460px' }}>
          <div className="card" style={{ padding: '2.25rem 2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '12px',
                  backgroundColor: '#f0fdfa',
                  border: '1px solid #ccfbf1',
                  color: '#0d9488',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                }}
                aria-hidden="true"
              >
                <FaSignInAlt size={22} />
              </div>
              <h1 style={{ fontSize: '1.625rem', color: '#0f172a', marginBottom: '0.4rem' }}>Sign In to CarePulse</h1>
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
                Access your patient, physician, or clinic staff portal
              </p>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                <FaExclamationCircle size={16} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">Email Address</label>
                <div className="input-with-icon">
                  <FaEnvelope className="input-icon-left" aria-hidden="true" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    autoComplete="email"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="login-password" className="form-label">Password</label>
                <div className="input-with-icon" style={{ position: 'relative' }}>
                  <FaLock className="input-icon-left" aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="form-input"
                    style={{ paddingRight: '2.75rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '0.625rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: '0.25rem',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '0.25rem' }}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: '#475569' }}>
              New patient?{' '}
              <Link to="/register" style={{ fontWeight: '600', color: '#0f766e' }}>
                Create a free account
              </Link>
            </div>

            {/* Collapsible Demo Accounts Helper */}
            <div style={{ marginTop: '1.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '1.125rem' }}>
              <button
                type="button"
                onClick={() => setShowDemo(!showDemo)}
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', justifyContent: 'space-between' }}
                aria-expanded={showDemo}
              >
                <span>Demo Credentials (Local Testing)</span>
                {showDemo ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
              </button>

              {showDemo && (
                <div
                  style={{
                    marginTop: '0.875rem',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.5rem',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => fillCredentials('john.doe@example.com', 'Patient@123')}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.78rem' }}
                  >
                    <FaUser color="#0d9488" aria-hidden="true" />
                    <span>Patient John</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillCredentials('dr.sharma@carepulse.com', 'Doctor@123')}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.78rem' }}
                  >
                    <FaUserMd color="#0d9488" aria-hidden="true" />
                    <span>Dr. Sharma</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillCredentials('reception@carepulse.com', 'Reception@123')}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.78rem' }}
                  >
                    <FaUserTie color="#0d9488" aria-hidden="true" />
                    <span>Receptionist</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillCredentials('admin@carepulse.com', 'Admin@123')}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.78rem' }}
                  >
                    <FaShieldAlt color="#0d9488" aria-hidden="true" />
                    <span>Admin</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Login;
