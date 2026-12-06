import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { formatReadableDate, formatTime12h } from '../../utils/dateUtils';
import {
  FaHistory,
  FaSearch,
  FaFilter,
  FaNotesMedical,
} from 'react-icons/fa';

const AppointmentHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedNotesApt, setSelectedNotesApt] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.append('status', statusFilter);

        const res = await api.get(`/appointments/my?${params.toString()}`);
        if (res.data.success) {
          setAppointments(res.data.appointments);
        }
      } catch {
        setError('Failed to load appointment history.');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [statusFilter]);

  const filteredAppointments = appointments.filter((apt) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const docMatch = apt.doctorId?.userId?.name?.toLowerCase().includes(term);
    const refMatch = apt.appointmentReference?.toLowerCase().includes(term);
    const deptMatch = apt.departmentId?.name?.toLowerCase().includes(term);
    return docMatch || refMatch || deptMatch;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Medical Visits"
        title="Appointment History"
        subtitle="Review all completed, cancelled, and upcoming clinic bookings along with physician notes."
      />

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            alignItems: 'end',
          }}
        >
          <div>
            <label htmlFor="history-search" className="form-label">Search History</label>
            <div className="input-with-icon">
              <FaSearch className="input-icon-left" aria-hidden="true" />
              <input
                id="history-search"
                type="text"
                placeholder="Reference, doctor, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="history-status" className="form-label">Filter by Status</label>
            <div className="input-with-icon">
              <FaFilter className="input-icon-left" aria-hidden="true" />
              <select
                id="history-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-select"
              >
                <option value="">All Appointment Statuses</option>
                <option value="Completed">Completed</option>
                <option value="Checked In">Checked In</option>
                <option value="Booked">Booked</option>
                <option value="Cancelled">Cancelled</option>
                <option value="No Show">No Show</option>
              </select>
            </div>
          </div>

          {(statusFilter || searchTerm) && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('');
                  setSearchTerm('');
                }}
                className="btn btn-secondary"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading appointment history..." />
      ) : filteredAppointments.length === 0 ? (
        <EmptyState
          icon={<FaHistory size={24} />}
          title="No Matching Appointments"
          description="No appointments matched your current search or status selection."
          action={
            <Link to="/patient/doctors" className="btn btn-primary">
              Browse Doctors
            </Link>
          }
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Physician</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Doctor Notes</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((apt) => (
                  <tr key={apt._id}>
                    <td style={{ fontWeight: '700', color: '#0f172a' }}>
                      <Link to={`/patient/confirmation/${apt._id}`} style={{ color: '#0f766e' }}>
                        {apt.appointmentReference}
                      </Link>
                    </td>
                    <td>{apt.doctorId?.userId?.name || 'Doctor'}</td>
                    <td>
                      <span style={{ color: '#0f766e', fontWeight: '500' }}>
                        {apt.departmentId?.name || apt.doctorId?.departmentId?.name}
                      </span>
                    </td>
                    <td>{formatReadableDate(apt.appointmentDate)}</td>
                    <td>
                      {formatTime12h(apt.startTime)} – {formatTime12h(apt.endTime)}
                    </td>
                    <td className="tabular-nums">${apt.consultationFee}</td>
                    <td><StatusBadge status={apt.status} /></td>
                    <td>
                      {apt.notes ? (
                        <button
                          type="button"
                          onClick={() => setSelectedNotesApt(apt)}
                          className="btn btn-outline btn-sm"
                        >
                          <FaNotesMedical aria-hidden="true" />
                          <span>View Notes</span>
                        </button>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '0.8125rem' }}>None</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Doctor Notes Modal Dialog */}
      <Modal
        isOpen={Boolean(selectedNotesApt)}
        onClose={() => setSelectedNotesApt(null)}
        title="Physician Consultation Notes"
        subtitle={
          selectedNotesApt
            ? `${selectedNotesApt.doctorId?.userId?.name} • ${formatReadableDate(selectedNotesApt.appointmentDate)}`
            : ''
        }
      >
        {selectedNotesApt && (
          <>
            <div
              style={{
                backgroundColor: '#f8fafc',
                padding: '0.875rem 1rem',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                marginBottom: '1rem',
                fontSize: '0.875rem',
                color: '#334155',
              }}
            >
              <div><strong>Reference:</strong> {selectedNotesApt.appointmentReference}</div>
              <div><strong>Visit Time:</strong> {formatTime12h(selectedNotesApt.startTime)}</div>
            </div>
            <div
              style={{
                backgroundColor: '#ffffff',
                padding: '1.125rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.9375rem',
                color: '#0f172a',
                lineHeight: '1.65',
                marginBottom: '1.25rem',
              }}
            >
              {selectedNotesApt.notes}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setSelectedNotesApt(null)}
                className="btn btn-primary"
              >
                Close
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default AppointmentHistory;
