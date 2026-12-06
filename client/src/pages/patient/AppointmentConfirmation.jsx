import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import { formatReadableDate, formatTime12h } from '../../utils/dateUtils';
import {
  FaCheckCircle,
  FaPrint,
  FaArrowRight,
  FaCalendarCheck,
} from 'react-icons/fa';

const AppointmentConfirmation = () => {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const res = await api.get(`/appointments/${id}`);
        if (res.data.success) {
          setAppointment(res.data.appointment);
        }
      } catch {
        setError('Unable to retrieve appointment confirmation details.');
      } finally {
        setLoading(false);
      }
    };
    fetchAppointment();
  }, [id]);

  if (loading) {
    return <LoadingState message="Loading appointment confirmation..." />;
  }

  if (error || !appointment) {
    return (
      <EmptyState
        icon={<FaCalendarCheck size={24} />}
        title="Confirmation Not Found"
        description={error || 'The requested appointment record could not be loaded.'}
        action={
          <Link to="/patient/appointments" className="btn btn-primary">
            Go to My Appointments
          </Link>
        }
      />
    );
  }

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <div className="no-print">
        <PageHeader
          eyebrow="Booking Confirmed"
          title="Appointment Receipt"
          subtitle="Keep this reference code handy for check-in at the CarePulse reception desk."
        />
      </div>

      <div className="card" style={{ padding: '2.25rem 2rem', textAlign: 'center' }}>
        <div
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: '#dcfce7',
            color: '#15803d',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
          }}
          aria-hidden="true"
        >
          <FaCheckCircle size={30} />
        </div>

        <h2 style={{ fontSize: '1.5rem', color: '#0f172a', marginBottom: '0.35rem' }}>
          Your Visit Is Confirmed
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.9375rem', marginBottom: '1.5rem' }}>
          Please arrive 10 minutes before your scheduled consultation time.
        </p>

        {/* Reference Highlight */}
        <div
          style={{
            backgroundColor: '#f0fdfa',
            border: '1px solid #99f6e4',
            borderRadius: '12px',
            padding: '1.25rem',
            marginBottom: '1.75rem',
          }}
        >
          <span style={{ fontSize: '0.75rem', color: '#0f766e', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Appointment Reference Code
          </span>
          <div
            style={{
              fontSize: '1.625rem',
              fontWeight: '800',
              color: '#0f172a',
              letterSpacing: '0.05em',
              margin: '4px 0',
            }}
          >
            {appointment.appointmentReference}
          </div>
          <span style={{ fontSize: '0.8125rem', color: '#475569' }}>
            Show this code when checking in at the clinic front desk.
          </span>
        </div>

        {/* Details List */}
        <div
          style={{
            textAlign: 'left',
            backgroundColor: '#f8fafc',
            borderRadius: '12px',
            padding: '1.25rem',
            border: '1px solid #e2e8f0',
            marginBottom: '1.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.8rem',
            fontSize: '0.9375rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.6rem' }}>
            <span style={{ color: '#64748b' }}>Physician</span>
            <strong style={{ color: '#0f172a', textAlign: 'right' }}>{appointment.doctorId?.userId?.name}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.6rem' }}>
            <span style={{ color: '#64748b' }}>Department</span>
            <span style={{ color: '#0f766e', fontWeight: '600', textAlign: 'right' }}>{appointment.departmentId?.name}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.6rem' }}>
            <span style={{ color: '#64748b' }}>Date &amp; Time</span>
            <strong style={{ color: '#0f172a', textAlign: 'right' }}>
              {formatReadableDate(appointment.appointmentDate)} &bull; {formatTime12h(appointment.startTime)} – {formatTime12h(appointment.endTime)}
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.6rem' }}>
            <span style={{ color: '#64748b' }}>Patient</span>
            <span style={{ textAlign: 'right' }}>{appointment.patientId?.name} ({appointment.patientId?.phone})</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.6rem' }}>
            <span style={{ color: '#64748b' }}>Consultation Fee</span>
            <strong className="tabular-nums">${appointment.consultationFee}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.6rem' }}>
            <span style={{ color: '#64748b' }}>Reason</span>
            <span style={{ textAlign: 'right' }}>{appointment.reasonForVisit || 'General Consultation'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#64748b' }}>Current Status</span>
            <StatusBadge status={appointment.status} />
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn btn-secondary"
          >
            <FaPrint aria-hidden="true" />
            <span>Print Receipt</span>
          </button>
          <Link to="/patient/appointments" className="btn btn-primary">
            <span>View My Appointments</span>
            <FaArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AppointmentConfirmation;
