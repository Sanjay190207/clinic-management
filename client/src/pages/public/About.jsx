import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import {
  FaHeartbeat,
  FaAward,
  FaUserNurse,
  FaHandHoldingMedical,
  FaCheckCircle,
} from 'react-icons/fa';

const About = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <div className="public-banner">
        <div className="container">
          <h1>About CarePulse Clinic</h1>
          <p>
            Delivering compassionate outpatient care and transparent appointment scheduling for patients of all ages.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '3.5rem 1.5rem', flex: 1 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '2.75rem',
            alignItems: 'center',
            marginBottom: '3.5rem',
          }}
        >
          <div>
            <span style={{ color: '#0f766e', fontWeight: '700', fontSize: '0.8125rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Our Founding Mission
            </span>
            <h2 style={{ fontSize: 'clamp(1.625rem, 2.5vw, 2rem)', margin: '0.5rem 0 1.125rem', color: '#0f172a' }}>
              Bridging Clinical Excellence with Simple Scheduling
            </h2>
            <p style={{ color: '#475569', lineHeight: '1.7', marginBottom: '1rem' }}>
              CarePulse was founded to replace long waiting queues and uncertain phone callbacks with clear, predictable digital booking. Our goal is to make finding a physician and managing appointments effortless for every patient.
            </p>
            <p style={{ color: '#475569', lineHeight: '1.7', marginBottom: '1.5rem' }}>
              Our outpatient facility brings together general practitioners and board-certified specialists in Cardiology, Pediatrics, Dermatology, Orthopedics, and Neurology under one roof.
            </p>
            <div style={{ display: 'flex', gap: '0.875rem', flexWrap: 'wrap' }}>
              <Link to="/doctors" className="btn btn-primary">Find a Doctor</Link>
              <Link to="/services" className="btn btn-secondary">Explore Services</Link>
            </div>
          </div>

          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>Core Clinical Standards</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
              <div style={{ display: 'flex', gap: '0.875rem' }}>
                <div style={{ color: '#0d9488', marginTop: '3px', flexShrink: 0 }}><FaCheckCircle size={18} aria-hidden="true" /></div>
                <div>
                  <h4 style={{ fontSize: '1rem', marginBottom: '0.2rem' }}>Dedicated Consultation Time</h4>
                  <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    Structured 30-minute consultation windows ensure unhurried, thorough physician evaluations.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.875rem' }}>
                <div style={{ color: '#0d9488', marginTop: '3px', flexShrink: 0 }}><FaCheckCircle size={18} aria-hidden="true" /></div>
                <div>
                  <h4 style={{ fontSize: '1rem', marginBottom: '0.2rem' }}>Clear Fees &amp; Fair Cancellation</h4>
                  <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    Upfront consultation pricing with straightforward online cancellation at least 2 hours prior.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.875rem' }}>
                <div style={{ color: '#0d9488', marginTop: '3px', flexShrink: 0 }}><FaCheckCircle size={18} aria-hidden="true" /></div>
                <div>
                  <h4 style={{ fontSize: '1rem', marginBottom: '0.2rem' }}>Strict Patient Privacy</h4>
                  <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    Role-based access controls ensure only authorized clinic staff and your assigned physician view your bookings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))',
            gap: '1.5rem',
          }}
        >
          <div className="card">
            <FaAward size={28} color="#0d9488" style={{ marginBottom: '0.875rem' }} aria-hidden="true" />
            <h3 style={{ fontSize: '1.125rem', marginBottom: '0.4rem' }}>Verified Specialists</h3>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: '1.6' }}>
              Board-certified physicians with extensive clinical experience across primary and specialty care.
            </p>
          </div>
          <div className="card">
            <FaUserNurse size={28} color="#0d9488" style={{ marginBottom: '0.875rem' }} aria-hidden="true" />
            <h3 style={{ fontSize: '1.125rem', marginBottom: '0.4rem' }}>Coordinated Front Desk</h3>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: '1.6' }}>
              Our reception team supports patient check-ins, scheduling assistance, and smooth clinic flow.
            </p>
          </div>
          <div className="card">
            <FaHandHoldingMedical size={28} color="#0d9488" style={{ marginBottom: '0.875rem' }} aria-hidden="true" />
            <h3 style={{ fontSize: '1.125rem', marginBottom: '0.4rem' }}>Preventative Care Focus</h3>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: '1.6' }}>
              Routine checkups, early screenings, and practical follow-up notes to support long-term health.
            </p>
          </div>
          <div className="card">
            <FaHeartbeat size={28} color="#0d9488" style={{ marginBottom: '0.875rem' }} aria-hidden="true" />
            <h3 style={{ fontSize: '1.125rem', marginBottom: '0.4rem' }}>Conflict-Free Booking</h3>
            <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: '1.6' }}>
              Live slot availability prevents double bookings and gives you an instant confirmation reference.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;
