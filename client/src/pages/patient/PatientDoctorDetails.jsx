import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import DoctorScheduleCard from '../../components/doctors/DoctorScheduleCard';
import { FaArrowLeft, FaUserMd } from 'react-icons/fa';

const PatientDoctorDetails = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDoctor = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/doctors/${id}`);
        if (res.data.success) {
          setDoctor(res.data.doctor);
          setAvailability(res.data.availability || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load physician profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id]);

  return (
    <div>
      <PageHeader
        eyebrow={doctor?.departmentId?.name || 'Physician Profile'}
        title={doctor?.userId?.name || 'Doctor Details'}
        subtitle="Review clinical credentials, biography, consultation fee, and weekly hours before booking."
        actions={
          <Link to="/patient/doctors" className="btn btn-secondary btn-sm">
            <FaArrowLeft aria-hidden="true" />
            <span>Back to Doctors</span>
          </Link>
        }
      />

      {loading ? (
        <LoadingState message="Loading physician schedule and details..." />
      ) : error || !doctor ? (
        <EmptyState
          icon={<FaUserMd size={24} />}
          title="Physician Not Found"
          description={error || 'The requested physician profile is unavailable.'}
          action={
            <Link to="/patient/doctors" className="btn btn-primary">
              Browse All Doctors
            </Link>
          }
        />
      ) : (
        <DoctorScheduleCard doctor={doctor} availability={availability} />
      )}
    </div>
  );
};

export default PatientDoctorDetails;
