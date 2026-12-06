import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { formatReadableDate, formatTime12h } from '../../utils/dateUtils';
import {
  FaUserMd,
  FaCalendarDay,
  FaCalendarWeek,
  FaCheckCircle,
  FaClock,
  FaUserCheck,
  FaUserSlash,
} from 'react-icons/fa';

const DEFAULT_DOCTOR_IMG =
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80';

const DoctorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Status Update Modal state
  const [updatingApt, setUpdatingApt] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [submittingStatus, setSubmittingStatus] = useState(false);
  const [statusError, setStatusError] = useState('');

  const fetchDoctorDashboard = async () => {
    try {
      const res = await api.get('/dashboard/doctor');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load physician dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorDashboard();
  }, []);

  const openStatusModal = (apt, targetStatus) => {
    setUpdatingApt(apt);
    setNextStatus(targetStatus);
    setDoctorNotes(apt.notes || '');
    setStatusError('');
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!updatingApt || !nextStatus) return;

    setSubmittingStatus(true);
    setStatusError('');

    try {
      const res = await api.patch(`/appointments/${updatingApt._id}/status`, {
        status: nextStatus,
        notes: doctorNotes,
      });

      if (res.data.success) {
        setActionSuccess(`Appointment ${updatingApt.appointmentReference} updated to ${nextStatus}.`);
        setUpdatingApt(null);
        fetchDoctorDashboard();
      }
    } catch (err) {
      setStatusError(err.response?.data?.message || 'Failed to update appointment status.');
    } finally {
      setSubmittingStatus(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading physician portal..." />;
  }

  const doctor = data?.doctor;
  const stats = data?.stats || { total: 0, today: 0, completed: 0, pending: 0 };
  const todayAppointments = data?.todayAppointments || [];
  const upcomingAppointments = data?.upcomingAppointments || [];

  return (
    <div>
      <PageHeader
        eyebrow={`Physician Portal • ${doctor?.departmentId?.name || 'Specialty'}`}
        title={doctor?.userId?.name || 'Physician Dashboard'}
        subtitle={`${doctor?.qualification || ''} • ${doctor?.experience || 0} yrs exp • Fee: $${doctor?.consultationFee || 0}`}
        actions={
          <>
            <Link to="/doctor/today" className="btn btn-primary">
              <FaCalendarDay aria-hidden="true" />
              <span>Today&apos;s Queue ({todayAppointments.length})</span>
            </Link>
            <Link to="/doctor/weekly" className="btn btn-secondary">
              <FaCalendarWeek aria-hidden="true" />
              <span>Weekly Schedule</span>
            </Link>
          </>
        }
      />

      {actionSuccess && (
        <div className="alert alert-success" role="status">
          <FaCheckCircle size={18} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* Doctor Identity Strip + Stats */}
      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <StatCard icon={<FaCalendarDay size={20} />} value={stats.today} label="Today's Patients" tone="teal" />
        <StatCard icon={<FaClock size={20} />} value={stats.pending} label="Pending / In-Queue" tone="sky" />
        <StatCard icon={<FaCheckCircle size={20} />} value={stats.completed} label="Completed Visits" tone="green" />
        <StatCard icon={<FaUserMd size={20} />} value={stats.total} label="Lifetime Appointments" tone="slate" />
      </div>

      {/* Today's Schedule Table */}
      <div className="card" style={{ marginBottom: '1.75rem' }}>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <img
              src={doctor?.profileImage || DEFAULT_DOCTOR_IMG}
              alt={doctor?.userId?.name}
              style={{ width: '44px', height: '44px', borderRadius: '10px', objectFit: 'cover', border: '1px solid #e2e8f0' }}
            />
            <div>
              <h2 style={{ fontSize: '1.1875rem' }}>Today&apos;s Scheduled Consultations</h2>
              <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                {formatReadableDate(data?.todayDate)} &bull; Check in patients and record consultation notes
              </p>
            </div>
          </div>
          <Link to="/doctor/today" className="btn btn-outline btn-sm">
            Full Patient Queue
          </Link>
        </div>

        {todayAppointments.length === 0 ? (
          <EmptyState
            icon={<FaCalendarDay size={22} />}
            title="No Patients Scheduled Today"
            description="You have no outpatient consultations booked for today."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time Slot</th>
                  <th>Patient Name</th>
                  <th>Contact Phone</th>
                  <th>Visit Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {todayAppointments.map((apt) => (
                  <tr key={apt._id}>
                    <td style={{ fontWeight: '700', color: '#0f172a' }}>
                      {formatTime12h(apt.startTime)} – {formatTime12h(apt.endTime)}
                    </td>
                    <td style={{ fontWeight: '600' }}>{apt.patientId?.name || 'Patient'}</td>
                    <td>{apt.patientId?.phone || '-'}</td>
                    <td>{apt.reasonForVisit}</td>
                    <td><StatusBadge status={apt.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                        {apt.status === 'Booked' && (
                          <button
                            type="button"
                            onClick={() => openStatusModal(apt, 'Checked In')}
                            className="btn btn-secondary btn-sm"
                          >
                            <FaUserCheck color="#0d9488" aria-hidden="true" />
                            <span>Check In</span>
                          </button>
                        )}
                        {['Booked', 'Checked In'].includes(apt.status) && (
                          <button
                            type="button"
                            onClick={() => openStatusModal(apt, 'Completed')}
                            className="btn btn-primary btn-sm"
                          >
                            <FaCheckCircle aria-hidden="true" />
                            <span>Complete</span>
                          </button>
                        )}
                        {['Booked', 'Checked In'].includes(apt.status) && (
                          <button
                            type="button"
                            onClick={() => openStatusModal(apt, 'No Show')}
                            className="btn btn-secondary btn-sm"
                          >
                            <FaUserSlash aria-hidden="true" />
                            <span>No Show</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upcoming Appointments */}
      <div className="card">
        <div style={{ marginBottom: '1.125rem' }}>
          <h2 style={{ fontSize: '1.1875rem', marginBottom: '0.25rem' }}>Upcoming Appointments (Next 10)</h2>
          <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
            Future scheduled consultations across upcoming clinic operating days
          </p>
        </div>

        {upcomingAppointments.length === 0 ? (
          <p style={{ color: '#64748b', textAlign: 'center', padding: '1.75rem 0', fontSize: '0.9rem' }}>
            No upcoming appointments scheduled in the immediate pipeline.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Reference</th>
                  <th>Patient Name</th>
                  <th>Phone</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {upcomingAppointments.map((apt) => (
                  <tr key={apt._id}>
                    <td style={{ fontWeight: '600' }}>{formatReadableDate(apt.appointmentDate)}</td>
                    <td>{formatTime12h(apt.startTime)}</td>
                    <td style={{ fontWeight: '600', color: '#0f172a' }}>{apt.appointmentReference}</td>
                    <td>{apt.patientId?.name}</td>
                    <td>{apt.patientId?.phone}</td>
                    <td>{apt.reasonForVisit}</td>
                    <td><StatusBadge status={apt.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Doctor Status & Notes Modal Dialog */}
      <Modal
        isOpen={Boolean(updatingApt)}
        onClose={() => !submittingStatus && setUpdatingApt(null)}
        title={`Update Status: ${nextStatus}`}
        subtitle={
          updatingApt
            ? `${updatingApt.patientId?.name} • ${formatTime12h(updatingApt.startTime)} (${formatReadableDate(updatingApt.appointmentDate)})`
            : ''
        }
      >
        {updatingApt && (
          <>
            {statusError && (
              <div className="alert alert-danger" role="alert">
                <span>{statusError}</span>
              </div>
            )}

            <form onSubmit={handleStatusSubmit}>
              <div className="form-group">
                <label htmlFor="doc-dash-notes" className="form-label">
                  Consultation Notes &amp; Patient Instructions
                </label>
                <textarea
                  id="doc-dash-notes"
                  rows={4}
                  placeholder="Record clinical findings, recommended follow-up, or guidance for the patient..."
                  value={doctorNotes}
                  onChange={(e) => setDoctorNotes(e.target.value)}
                  className="form-textarea"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setUpdatingApt(null)}
                  disabled={submittingStatus}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingStatus}
                  className="btn btn-primary"
                >
                  {submittingStatus ? 'Saving...' : `Confirm ${nextStatus}`}
                </button>
              </div>
            </form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default DoctorDashboard;
