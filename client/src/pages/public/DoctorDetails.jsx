import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import DoctorScheduleCard from '../../components/doctors/DoctorScheduleCard';
import { FaArrowLeft, FaUserMd } from 'react-icons/fa';

const DoctorDetails = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await api.get(`/doctors/${id}`);
        if (res.data.success) {
          setDoctor(res.data.doctor);
          setAvailability(res.data.availability || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load physician details.');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <div className="public-banner" style={{ padding: '2.5rem 0' }}>
        <div className="container">
          <Link
            to="/doctors"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#ccfbf1',
              fontSize: '0.875rem',
              marginBottom: '0.875rem',
              fontWeight: '500',
            }}
          >
            <FaArrowLeft aria-hidden="true" />
            <span>Back to All Physicians</span>
          </Link>
          <h1>{doctor?.userId?.name || 'Physician Profile'}</h1>
          <p>{doctor?.departmentId?.name ? `${doctor.departmentId.name} Specialty` : 'CarePulse Medical Staff'}</p>
        </div>
      </div>

      <div className="container" style={{ padding: '3rem 1.5rem', flex: 1 }}>
        {loading ? (
          <LoadingState message="Loading doctor details..." />
        ) : error || !doctor ? (
          <EmptyState
            icon={<FaUserMd size={24} />}
            title="Physician Not Found"
            description={error || 'Unable to load profile.'}
            action={
              <Link to="/doctors" className="btn btn-primary">
                <FaArrowLeft aria-hidden="true" />
                <span>Back to Doctors</span>
              </Link>
            }
          />
        ) : (
          <DoctorScheduleCard doctor={doctor} availability={availability} />
        )}
      </div>

      <Footer />
    </div>
  );
};

export default DoctorDetails;
