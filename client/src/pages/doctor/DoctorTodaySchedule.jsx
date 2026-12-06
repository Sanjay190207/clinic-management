import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { formatReadableDate, formatTime12h } from '../../utils/dateUtils';
import {
  FaCalendarDay,
  FaUserCheck,
  FaCheckCircle,
  FaUserSlash,
  FaNotesMedical,
  FaFilter,
} from 'react-icons/fa';

const DoctorTodaySchedule = () => {
  const [appointments, setAppointments] = useState([]);
  const [todayDate, setTodayDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [error, setError] = useState('');

  // Status & Notes modal state
  const [selectedApt, setSelectedApt] = useState(null);
  const [targetStatus, setTargetStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchTodayAppointments = async () => {
    try {
      const res = await api.get('/dashboard/doctor');
      if (res.data.success) {
        setAppointments(res.data.data.todayAppointments || []);
        setTodayDate(res.data.data.todayDate);
      }
    } catch {
      setError('Failed to fetch today’s schedule.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodayAppointments();
  }, []);

  const openModal = (apt, status) => {
    setSelectedApt(apt);
    setTargetStatus(status);
    setNotes(apt.notes || '');
    setModalError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApt || !targetStatus) return;

    setSubmitting(true);
    setModalError('');

    try {
      const res = await api.patch(`/appointments/${selectedApt._id}/status`, {
        status: targetStatus,
        notes,
      });

      if (res.data.success) {
        setActionSuccess(`Patient ${selectedApt.patientId?.name} status updated to ${targetStatus}.`);
        setSelectedApt(null);
        fetchTodayAppointments();
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = appointments.filter((apt) => {
    if (!filterStatus) return true;
    return apt.status === filterStatus;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Daily Queue"
        title="Today's Patient Schedule"
        subtitle={`Active consultation queue for ${formatReadableDate(todayDate)}`}
        actions={
          <div className="input-with-icon" style={{ minWidth: '210px' }}>
            <FaFilter className="input-icon-left" aria-hidden="true" />
            <select
              aria-label="Filter today's schedule by status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-select"
            >
              <option value="">All Statuses ({appointments.length})</option>
              <option value="Booked">Booked</option>
              <option value="Checked In">Checked In</option>
              <option value="Completed">Completed</option>
              <option value="No Show">No Show</option>
            </select>
          </div>
        }
      />

      {actionSuccess && (
        <div className="alert alert-success" role="status">
          <FaCheckCircle size={16} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingState message="Loading today's patient queue..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FaCalendarDay size={24} />}
          title="No Patients in Queue"
          description="No appointments match the selected filter for today."
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time Slot</th>
                  <th>Patient</th>
                  <th>Phone</th>
                  <th>Consultation Reason</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((apt) => (
                  <tr key={apt._id}>
                    <td style={{ fontWeight: '700', color: '#0f172a' }}>
                      {formatTime12h(apt.startTime)} – {formatTime12h(apt.endTime)}
                    </td>
                    <td style={{ fontWeight: '600' }}>{apt.patientId?.name}</td>
                    <td>{apt.patientId?.phone || '-'}</td>
                    <td>{apt.reasonForVisit}</td>
                    <td><StatusBadge status={apt.status} /></td>
                    <td style={{ maxWidth: '220px', fontSize: '0.8125rem', color: '#475569' }}>
                      {apt.notes ? apt.notes.slice(0, 50) + (apt.notes.length > 50 ? '...' : '') : '-'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
                        {apt.status === 'Booked' && (
                          <button
                            type="button"
                            onClick={() => openModal(apt, 'Checked In')}
                            className="btn btn-secondary btn-sm"
                          >
                            <FaUserCheck color="#0d9488" aria-hidden="true" />
                            <span>Check In</span>
                          </button>
                        )}
                        {['Booked', 'Checked In'].includes(apt.status) && (
                          <button
                            type="button"
                            onClick={() => openModal(apt, 'Completed')}
                            className="btn btn-primary btn-sm"
                          >
                            <FaCheckCircle aria-hidden="true" />
                            <span>Complete</span>
                          </button>
                        )}
                        {['Booked', 'Checked In'].includes(apt.status) && (
                          <button
                            type="button"
                            onClick={() => openModal(apt, 'No Show')}
                            className="btn btn-secondary btn-sm"
                          >
                            <FaUserSlash aria-hidden="true" />
                            <span>No Show</span>
                          </button>
                        )}
                        {apt.status === 'Completed' && (
                          <button
                            type="button"
                            onClick={() => openModal(apt, 'Completed')}
                            className="btn btn-outline btn-sm"
                          >
                            <FaNotesMedical aria-hidden="true" />
                            <span>Edit Notes</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={Boolean(selectedApt)}
        onClose={() => !submitting && setSelectedApt(null)}
        title={`Update Consultation: ${targetStatus}`}
        subtitle={
          selectedApt
            ? `Patient: ${selectedApt.patientId?.name} • Slot: ${formatTime12h(selectedApt.startTime)}`
            : ''
        }
      >
        {selectedApt && (
          <>
            {modalError && (
              <div className="alert alert-danger" role="alert">
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="today-notes" className="form-label">
                  Consultation Notes &amp; Clinical Advice
                </label>
                <textarea
                  id="today-notes"
                  rows={4}
                  placeholder="Record patient findings, guidance, or follow-up recommendations..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="form-textarea"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setSelectedApt(null)}
                  disabled={submitting}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                >
                  {submitting ? 'Saving...' : `Save as ${targetStatus}`}
                </button>
              </div>
            </form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default DoctorTodaySchedule;
