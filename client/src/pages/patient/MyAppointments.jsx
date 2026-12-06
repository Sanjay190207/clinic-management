import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { formatReadableDate, formatTime12h, isCancellationEligible } from '../../utils/dateUtils';
import {
  FaCalendarCheck,
  FaTimes,
  FaExclamationTriangle,
  FaCheckCircle,
  FaCalendarPlus,
  FaReceipt,
} from 'react-icons/fa';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Cancellation Modal state
  const [cancellingAppt, setCancellingAppt] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments/my?upcoming=true');
      if (res.data.success) {
        setAppointments(res.data.appointments);
      }
    } catch {
      setError('Failed to fetch upcoming appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancellingAppt) return;

    setCancelSubmitting(true);
    setCancelError('');

    try {
      const res = await api.patch(`/appointments/${cancellingAppt._id}/cancel`, {
        reason: cancelReason || 'Cancelled by patient',
      });

      if (res.data.success) {
        setActionSuccess(
          `Appointment ${cancellingAppt.appointmentReference} was cancelled and the time slot has been released.`
        );
        setCancellingAppt(null);
        setCancelReason('');
        fetchAppointments();
      }
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Unable to cancel appointment. Check cutoff policy.');
    } finally {
      setCancelSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Active Schedule"
        title="My Upcoming Appointments"
        subtitle="View confirmed clinic visits, print your reference receipt, or cancel eligible bookings."
        actions={
          <Link to="/patient/doctors" className="btn btn-primary">
            <FaCalendarPlus aria-hidden="true" />
            <span>Book New Appointment</span>
          </Link>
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

      {loading ? (
        <LoadingState message="Loading your upcoming appointments..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={<FaCalendarCheck size={24} />}
          title="No Upcoming Appointments"
          description="You have no active visits scheduled right now. Browse doctors to book an appointment or check your past visit history."
          action={
            <>
              <Link to="/patient/doctors" className="btn btn-primary">
                Browse Doctors
              </Link>
              <Link to="/patient/history" className="btn btn-secondary">
                View Past History
              </Link>
            </>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
          {appointments.map((apt) => {
            const { eligible } = isCancellationEligible(apt.appointmentDate, apt.startTime, 2);

            return (
              <div key={apt._id} className="card" style={{ padding: '1.35rem 1.5rem' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    borderBottom: '1px solid #f1f5f9',
                    paddingBottom: '0.875rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>Reference:</span>
                    <span style={{ fontSize: '1.0625rem', fontWeight: '800', color: '#0f172a' }}>
                      {apt.appointmentReference}
                    </span>
                    {apt.status === 'Booked' && (
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: '600',
                          color: eligible ? '#0f766e' : '#92400e',
                          backgroundColor: eligible ? '#f0fdfa' : '#fffbeb',
                          border: `1px solid ${eligible ? '#ccfbf1' : '#fde68a'}`,
                          padding: '2px 8px',
                          borderRadius: '9999px',
                        }}
                      >
                        {eligible ? 'Cancellation Eligible' : 'Within 2h Cutoff'}
                      </span>
                    )}
                  </div>
                  <StatusBadge status={apt.status} />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
                    gap: '1.125rem',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Physician</span>
                    <div style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>
                      {apt.doctorId?.userId?.name || 'Assigned Doctor'}
                    </div>
                    <span style={{ fontSize: '0.8125rem', color: '#0f766e', fontWeight: '600' }}>
                      {apt.doctorId?.departmentId?.name}
                    </span>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Scheduled Slot</span>
                    <div style={{ fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>
                      {formatReadableDate(apt.appointmentDate)}
                    </div>
                    <span style={{ fontSize: '0.875rem', color: '#334155' }}>
                      {formatTime12h(apt.startTime)} – {formatTime12h(apt.endTime)}
                    </span>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Visit Reason</span>
                    <div style={{ fontSize: '0.875rem', color: '#334155' }}>
                      {apt.reasonForVisit || 'General Consultation'}
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Fee</span>
                    <div style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }} className="tabular-nums">
                      ${apt.consultationFee}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link to={`/patient/confirmation/${apt._id}`} className="btn btn-secondary btn-sm">
                      <FaReceipt aria-hidden="true" />
                      <span>Receipt</span>
                    </Link>
                    {apt.status === 'Booked' && (
                      <button
                        type="button"
                        onClick={() => {
                          setCancellingAppt(apt);
                          setCancelError('');
                          setCancelReason('');
                        }}
                        className="btn btn-danger-outline btn-sm"
                      >
                        <FaTimes aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Modal Dialog */}
      <Modal
        isOpen={Boolean(cancellingAppt)}
        onClose={() => !cancelSubmitting && setCancellingAppt(null)}
        title="Cancel Appointment"
        subtitle={
          cancellingAppt
            ? `Ref ${cancellingAppt.appointmentReference} • ${cancellingAppt.doctorId?.userId?.name}`
            : ''
        }
      >
        {cancellingAppt && (
          <>
            <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '1rem', lineHeight: '1.55' }}>
              Are you sure you want to cancel your visit scheduled for{' '}
              <strong>{formatReadableDate(cancellingAppt.appointmentDate)}</strong> at{' '}
              <strong>{formatTime12h(cancellingAppt.startTime)}</strong>?
            </p>

            <div className="alert alert-warning" style={{ marginBottom: '1rem' }}>
              <FaExclamationTriangle size={16} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
              <span>
                <strong>Cancellation Cutoff:</strong> Online cancellations must be submitted at least 2 hours before the scheduled appointment time.
              </span>
            </div>

            {cancelError && (
              <div className="alert alert-danger" role="alert">
                <span>{cancelError}</span>
              </div>
            )}

            <form onSubmit={handleCancelSubmit}>
              <div className="form-group">
                <label htmlFor="cancel-reason" className="form-label">
                  Reason for Cancellation (Optional)
                </label>
                <textarea
                  id="cancel-reason"
                  rows={2}
                  placeholder="e.g. Schedule conflict, rescheduling to next week..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="form-textarea"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setCancellingAppt(null)}
                  disabled={cancelSubmitting}
                  className="btn btn-secondary"
                >
                  Keep Appointment
                </button>
                <button
                  type="submit"
                  disabled={cancelSubmitting}
                  className="btn btn-danger"
                >
                  {cancelSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default MyAppointments;
