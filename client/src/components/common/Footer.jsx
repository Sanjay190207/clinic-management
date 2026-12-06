import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaHeartbeat,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
} from 'react-icons/fa';

const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: '#0f172a',
        color: '#cbd5e1',
        paddingTop: '3.5rem',
        paddingBottom: '2rem',
        marginTop: 'auto',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: '2.5rem',
            marginBottom: '2.75rem',
          }}
        >
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
              <div
                style={{
                  backgroundColor: '#0d9488',
                  color: '#ffffff',
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-hidden="true"
              >
                <FaHeartbeat size={18} />
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: '700', color: '#ffffff' }}>
                CarePulse
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: '1.65', color: '#94a3b8', marginBottom: '1.25rem' }}>
              A patient-centered clinic offering transparent online booking, specialist consultations, and coordinated outpatient care.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaPhoneAlt color="#2dd4bf" aria-hidden="true" />
                <span>Clinic Desk: +1 (800) 555-CARE</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaEnvelope color="#2dd4bf" aria-hidden="true" />
                <span>support@carepulse.com</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FaMapMarkerAlt color="#2dd4bf" aria-hidden="true" />
                <span>452 Wellness Blvd, Health District</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: '#ffffff', marginBottom: '1.125rem', fontSize: '1rem', fontWeight: '600' }}>
              Quick Navigation
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem' }}>
              <li><Link to="/" style={{ color: '#cbd5e1' }}>Home</Link></li>
              <li><Link to="/about" style={{ color: '#cbd5e1' }}>About Our Clinic</Link></li>
              <li><Link to="/services" style={{ color: '#cbd5e1' }}>Clinical Services</Link></li>
              <li><Link to="/doctors" style={{ color: '#cbd5e1' }}>Find a Doctor</Link></li>
              <li><Link to="/register" style={{ color: '#cbd5e1' }}>Patient Registration</Link></li>
              <li><Link to="/login" style={{ color: '#cbd5e1' }}>Patient &amp; Staff Login</Link></li>
            </ul>
          </div>

          {/* Clinical Departments */}
          <div>
            <h4 style={{ color: '#ffffff', marginBottom: '1.125rem', fontSize: '1rem', fontWeight: '600' }}>
              Specialties
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem', color: '#94a3b8' }}>
              <li>Cardiology &amp; Heart Health</li>
              <li>General Internal Medicine</li>
              <li>Pediatrics &amp; Adolescent Health</li>
              <li>Dermatology &amp; Skin Care</li>
              <li>Orthopedic Care &amp; Sports Medicine</li>
              <li>Neurology &amp; Cognitive Care</li>
            </ul>
          </div>

          {/* Clinic Hours */}
          <div>
            <h4 style={{ color: '#ffffff', marginBottom: '1.125rem', fontSize: '1rem', fontWeight: '600' }}>
              Operating Hours
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', fontSize: '0.875rem', color: '#94a3b8' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1e293b', paddingBottom: '0.5rem' }}>
                <span>Mon – Fri:</span>
                <span style={{ color: '#ffffff', fontWeight: '500' }}>08:00 AM – 06:00 PM</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1e293b', paddingBottom: '0.5rem' }}>
                <span>Saturday:</span>
                <span style={{ color: '#ffffff', fontWeight: '500' }}>09:00 AM – 02:00 PM</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Sunday:</span>
                <span style={{ color: '#fca5a5', fontWeight: '500' }}>Closed (Urgent Desk Only)</span>
              </div>
              <div
                style={{
                  marginTop: '0.75rem',
                  padding: '0.75rem',
                  backgroundColor: 'rgba(13, 148, 136, 0.14)',
                  border: '1px solid #0f766e',
                  borderRadius: '8px',
                  fontSize: '0.8125rem',
                  color: '#99f6e4',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <FaClock aria-hidden="true" />
                <span>Online appointment booking open 24/7</span>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid #1e293b',
            paddingTop: '1.75rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            fontSize: '0.8125rem',
            color: '#94a3b8',
          }}
        >
          <div>&copy; {new Date().getFullYear()} CarePulse Clinic Appointment Management System.</div>
          <div>Accessible Outpatient Scheduling Portal</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
