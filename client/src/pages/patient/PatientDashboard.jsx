import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import { formatReadableDate, formatTime12h } from '../../utils/dateUtils';
import {
  FaCalendarCheck,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaArrowRight,
  FaUserMd,
} from 'react-icons/fa';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard/patient');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch {
        setError('Unable to load your patient dashboard right now. Please refresh.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingState message="Loading your patient portal..." />;
  }

  const stats = data?.stats || { total: 0, upcoming: 0, completed: 0, cancelled: 0 };
  const nextAppt = data?.nextAppointment;
  const recent = data?.recentAppointments || [];

  return (
    <div>
      <PageHeader
        eyebrow="Patient Portal"
        title={`Welcome back, ${user?.name || 'Patient'}`}
        subtitle="Book a consultation, view your upcoming appointment time, or review past doctor notes."
        actions={
          <>
            <Link to="/patient/doctors" className="btn btn-primary">
              <FaCalendarCheck aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
            <Link to="/patient/appointments" className="btn btn-secondary">
              <span>My Appointments</span>
            </Link>
          </>
        }
      />

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <StatCard
          icon={<FaCalendarAlt size={20} />}
          value={stats.total}
          label="Total Bookings"
          tone="teal"
        />
        <StatCard
          icon={<FaClock size={20} />}
          value={stats.upcoming}
          label="Upcoming Active"
          tone="sky"
        />
        <StatCard
          icon={<FaCheckCircle size={20} />}
          value={stats.completed}
          label="Completed Visits"
          tone="green"
        />
        <StatCard
          icon={<FaTimesCircle size={20} />}
          value={stats.cancelled}
          label="Cancelled"
          tone="red"
        />
      </div>

      {/* Next Appointment Spotlight */}
      {nextAppt ? (
        <div
          className="card"
          style={{
            backgroundColor: '#f0fdfa',
            borderColor: '#99f6e4',
            marginBottom: '1.75rem',
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              borderBottom: '1px solid #ccfbf1',
              paddingBottom: '0.875rem',
              marginBottom: '1.125rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FaCalendarCheck color="#0d9488" size={17} aria-hidden="true" />
              <span style={{ fontSize: '0.8125rem', fontWeight: '700', color: '#0f766e', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Your Next Scheduled Visit
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.8125rem', color: '#334155' }}>
                Ref: <strong>{nextAppt.appointmentReference}</strong>
              </span>
              <StatusBadge status={nextAppt.status} />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.25rem',
              alignItems: 'center',
            }}
          >
            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Physician</span>
              <div style={{ fontSize: '1.0625rem', fontWeight: '700', color: '#0f172a' }}>
                {nextAppt.doctorId?.userId?.name || 'Assigned Doctor'}
              </div>
              <span style={{ fontSize: '0.8125rem', color: '#0f766e', fontWeight: '600' }}>
                {nextAppt.doctorId?.departmentId?.name || 'Department'}
              </span>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Date &amp; Time</span>
              <div style={{ fontSize: '1.0625rem', fontWeight: '700', color: '#0f172a' }}>
                {formatReadableDate(nextAppt.appointmentDate)}
              </div>
              <span style={{ fontSize: '0.875rem', color: '#334155' }}>
                {formatTime12h(nextAppt.startTime)} – {formatTime12h(nextAppt.endTime)}
              </span>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Reason for Visit</span>
              <div style={{ fontSize: '0.9375rem', color: '#334155' }}>
                {nextAppt.reasonForVisit || 'General Consultation'}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Link to={`/patient/confirmation/${nextAppt._id}`} className="btn btn-secondary btn-sm">
                View Receipt
              </Link>
              <Link to="/patient/appointments" className="btn btn-primary btn-sm">
                Manage Visit
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ marginBottom: '1.75rem' }}>
          <EmptyState
            icon={<FaUserMd size={24} />}
            title="No Upcoming Appointments"
            description="You do not have an active visit scheduled. Browse our clinic specialists to pick a date and open time slot."
            action={
              <Link to="/patient/doctors" className="btn btn-primary">
                <FaCalendarCheck aria-hidden="true" />
                <span>Find a Doctor &amp; Book</span>
              </Link>
            }
          />
        </div>
      )}

      {/* Recent Appointments Table */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1.25rem',
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.125rem' }}>Recent Appointment Activity</h2>
            <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
              Your latest consultation bookings and completed visits
            </p>
          </div>
          <Link
            to="/patient/history"
            style={{
              fontSize: '0.875rem',
              color: '#0f766e',
              fontWeight: '600',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
            }}
          >
            <span>View Full History</span>
            <FaArrowRight size={11} aria-hidden="true" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '0.9rem', textAlign: 'center', padding: '1.75rem 0' }}>
            No appointment records yet. Your bookings will appear here once scheduled.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Fee</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((apt) => (
                  <tr key={apt._id}>
                    <td style={{ fontWeight: '700', color: '#0f172a' }}>
                      <Link to={`/patient/confirmation/${apt._id}`} style={{ color: '#0f766e' }}>
                        {apt.appointmentReference}
                      </Link>
                    </td>
                    <td>{apt.doctorId?.userId?.name || 'Doctor'}</td>
                    <td>{apt.doctorId?.departmentId?.name || '-'}</td>
                    <td>{formatReadableDate(apt.appointmentDate)}</td>
                    <td>{formatTime12h(apt.startTime)}</td>
                    <td className="tabular-nums">${apt.consultationFee}</td>
                    <td><StatusBadge status={apt.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
