import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import {
  FaHeartbeat,
  FaStethoscope,
  FaBaby,
  FaBone,
  FaBrain,
  FaAllergies,
  FaCalendarCheck,
  FaHospital,
} from 'react-icons/fa';

const deptIcons = {
  Cardiology: <FaHeartbeat size={26} color="#0d9488" />,
  'General Medicine': <FaStethoscope size={26} color="#0d9488" />,
  Pediatrics: <FaBaby size={26} color="#0d9488" />,
  Dermatology: <FaAllergies size={26} color="#0d9488" />,
  Orthopedics: <FaBone size={26} color="#0d9488" />,
  Neurology: <FaBrain size={26} color="#0d9488" />,
};

const Services = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await api.get('/departments');
        if (res.data.success) {
          setDepartments(res.data.departments);
        }
      } catch {
        setError('Unable to load clinical departments right now.');
      } finally {
        setLoading(false);
      }
    };
    fetchDepartments();
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <div className="public-banner">
        <div className="container">
          <h1>Clinical Services &amp; Specialties</h1>
          <p>
            Comprehensive outpatient healthcare services delivered by experienced board-certified specialists.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '3.25rem 1.5rem', flex: 1 }}>
        {error && (
          <div className="alert alert-danger" role="alert">
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <LoadingState message="Loading clinical departments..." />
        ) : departments.length === 0 ? (
          <EmptyState
            icon={<FaHospital size={24} />}
            title="No Active Departments"
            description="Clinical departments are currently being updated. Please check back shortly."
          />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
              gap: '1.75rem',
            }}
          >
            {departments.map((dept) => {
              const docCount = dept.doctorCount ?? 0;
              return (
                <div key={dept._id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div
                    style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '12px',
                      backgroundColor: '#f0fdfa',
                      border: '1px solid #ccfbf1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '1.125rem',
                    }}
                    aria-hidden="true"
                  >
                    {deptIcons[dept.name] || <FaStethoscope size={26} color="#0d9488" />}
                  </div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{dept.name}</h3>
                  <p style={{ fontSize: '0.9375rem', color: '#475569', lineHeight: '1.6', marginBottom: '1.5rem', flex: 1 }}>
                    {dept.description}
                  </p>
                  <div
                    style={{
                      borderTop: '1px solid #f1f5f9',
                      paddingTop: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span style={{ fontSize: '0.8125rem', color: '#475569', fontWeight: '500' }}>
                      {docCount} Attending Physician{docCount === 1 ? '' : 's'}
                    </span>
                    <Link to={`/doctors?department=${dept._id}`} className="btn btn-outline btn-sm">
                      View Doctors
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* General Care Notice */}
        <div
          style={{
            marginTop: '3rem',
            backgroundColor: '#f0fdfa',
            border: '1px solid #99f6e4',
            borderRadius: '16px',
            padding: '2.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.5rem',
          }}
        >
          <div style={{ maxWidth: '620px' }}>
            <h3 style={{ fontSize: '1.375rem', color: '#0f766e', marginBottom: '0.5rem' }}>
              Not Sure Which Specialist to Book?
            </h3>
            <p style={{ color: '#334155', fontSize: '0.9375rem', lineHeight: '1.6' }}>
              Start with our General Medicine department for a primary health evaluation and guided referral to the appropriate specialist.
            </p>
          </div>
          <Link to="/doctors" className="btn btn-primary btn-lg">
            <FaCalendarCheck aria-hidden="true" />
            <span>Book Consultation</span>
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Services;
