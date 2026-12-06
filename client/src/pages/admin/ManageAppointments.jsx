import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import StatusBadge from '../../components/common/StatusBadge';
import { formatReadableDate, formatTime12h } from '../../utils/dateUtils';
import {
  FaCalendarCheck,
  FaSearch,
  FaFilter,
  FaUserCheck,
  FaCheckCircle,
  FaTimes,
  FaUserSlash,
  FaNotesMedical,
} from 'react-icons/fa';

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);

  // Filter & Pagination states
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState('');
  const [error, setError] = useState('');

  // Status Modal state
  const [updatingApt, setUpdatingApt] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [docRes, deptRes] = await Promise.all([
          api.get('/doctors?all=true'),
          api.get('/departments?all=true'),
        ]);
        if (docRes.data.success) setDoctors(docRes.data.doctors);
        if (deptRes.data.success) setDepartments(deptRes.data.departments);
      } catch {
        // Non-blocking
      }
    };
    fetchDropdowns();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (selectedDate) params.append('date', selectedDate);
      if (selectedStatus) params.append('status', selectedStatus);
      if (selectedDoctor) params.append('doctorId', selectedDoctor);
      if (selectedDepartment) params.append('departmentId', selectedDepartment);
      if (searchTerm) params.append('search', searchTerm);
      params.append('page', String(page));
      params.append('limit', '15');

      const res = await api.get(`/appointments?${params.toString()}`);
      if (res.data.success) {
        setAppointments(res.data.appointments);
        setPages(res.data.pages || 1);
        setTotal(res.data.total || 0);
      }
    } catch {
      setError('Failed to fetch clinic appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [selectedDate, selectedStatus, selectedDoctor, selectedDepartment, searchTerm, page]);

  const resetFilters = () => {
    setSelectedDate('');
    setSelectedStatus('');
    setSelectedDoctor('');
    setSelectedDepartment('');
    setSearchTerm('');
    setPage(1);
  };

  const openStatusModal = (apt, target) => {
    setUpdatingApt(apt);
    setNextStatus(target);
    setNotes(apt.notes || '');
    setModalError('');
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!updatingApt || !nextStatus) return;

    setSubmitting(true);
    setModalError('');

    try {
      const res = await api.patch(`/appointments/${updatingApt._id}/status`, {
        status: nextStatus,
        notes,
      });

      if (res.data.success) {
        setActionSuccess(`Appointment ${updatingApt.appointmentReference} updated to ${nextStatus}.`);
        setUpdatingApt(null);
        fetchAppointments();
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setSubmitting(false);
    }
  };

  const hasFilters = selectedDate || selectedStatus || selectedDoctor || selectedDepartment || searchTerm;

  return (
    <div>
      <PageHeader
        eyebrow="Clinic Scheduling"
        title="Appointment Master Console"
        subtitle="Manage patient check-ins, filter consultations by date or specialist, and update visit statuses."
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

      {/* Filter Toolbar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
            gap: '0.875rem',
            alignItems: 'end',
          }}
        >
          <div>
            <label htmlFor="admin-apt-search" className="form-label">Search</label>
            <div className="input-with-icon">
              <FaSearch className="input-icon-left" aria-hidden="true" />
              <input
                id="admin-apt-search"
                type="text"
                placeholder="Reference, patient, doctor..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="form-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-apt-date" className="form-label">Date</label>
            <input
              id="admin-apt-date"
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setPage(1);
              }}
              className="form-input"
            />
          </div>

          <div>
            <label htmlFor="admin-apt-status" className="form-label">Status</label>
            <div className="input-with-icon">
              <FaFilter className="input-icon-left" aria-hidden="true" />
              <select
                id="admin-apt-status"
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                className="form-select"
              >
                <option value="">All Statuses</option>
                <option value="Booked">Booked</option>
                <option value="Checked In">Checked In</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="No Show">No Show</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="admin-apt-dept" className="form-label">Department</label>
            <select
              id="admin-apt-dept"
              value={selectedDepartment}
              onChange={(e) => {
                setSelectedDepartment(e.target.value);
                setPage(1);
              }}
              className="form-select"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="admin-apt-doc" className="form-label">Physician</label>
            <select
              id="admin-apt-doc"
              value={selectedDoctor}
              onChange={(e) => {
                setSelectedDoctor(e.target.value);
                setPage(1);
              }}
              className="form-select"
            >
              <option value="">All Physicians</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.userId?.name} ({d.departmentId?.name})
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <div>
              <button type="button" onClick={resetFilters} className="btn btn-secondary">
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Appointment Table */}
      {loading ? (
        <LoadingState message="Loading clinic appointments..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={<FaCalendarCheck size={24} />}
          title="No Appointments Found"
          description="No appointments matched your current date, doctor, department, or status filters."
          action={
            hasFilters && (
              <button type="button" onClick={resetFilters} className="btn btn-primary">
                Reset Filters
              </button>
            )
          }
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Patient</th>
                  <th>Physician</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => (
                  <tr key={apt._id}>
                    <td style={{ fontWeight: '700', color: '#0f172a' }}>
                      {apt.appointmentReference}
                    </td>
                    <td>
                      <div style={{ fontWeight: '600' }}>{apt.patientId?.name || 'Patient'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{apt.patientId?.phone}</div>
                    </td>
                    <td>{apt.doctorId?.userId?.name || 'Doctor'}</td>
                    <td>
                      <span style={{ color: '#0f766e', fontWeight: '500' }}>
                        {apt.departmentId?.name || apt.doctorId?.departmentId?.name || '-'}
                      </span>
                    </td>
                    <td>{formatReadableDate(apt.appointmentDate)}</td>
                    <td>{formatTime12h(apt.startTime)}</td>
                    <td className="tabular-nums">${apt.consultationFee}</td>
                    <td><StatusBadge status={apt.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {apt.status === 'Booked' && (
                          <button
                            type="button"
                            onClick={() => openStatusModal(apt, 'Checked In')}
                            className="btn btn-secondary btn-sm"
                            title="Check In Patient at Reception"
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
                            title="Complete Consultation"
                          >
                            <FaCheckCircle aria-hidden="true" />
                            <span>Complete</span>
                          </button>
                        )}
                        {['Booked', 'Checked In'].includes(apt.status) && (
                          <button
                            type="button"
                            onClick={() => openStatusModal(apt, 'No Show')}
                            className="btn btn-secondary btn-sm btn-icon"
                            title="Mark Patient No-Show"
                            aria-label={`Mark ${apt.appointmentReference} as No Show`}
                          >
                            <FaUserSlash aria-hidden="true" />
                          </button>
                        )}
                        {['Booked', 'Checked In'].includes(apt.status) && (
                          <button
                            type="button"
                            onClick={() => openStatusModal(apt, 'Cancelled')}
                            className="btn btn-danger-outline btn-sm btn-icon"
                            title="Cancel Appointment"
                            aria-label={`Cancel appointment ${apt.appointmentReference}`}
                          >
                            <FaTimes aria-hidden="true" />
                          </button>
                        )}
                        {apt.notes && !['Booked', 'Checked In'].includes(apt.status) && (
                          <button
                            type="button"
                            onClick={() => openStatusModal(apt, apt.status)}
                            className="btn btn-outline btn-sm btn-icon"
                            title="View Consultation Notes"
                            aria-label={`View notes for ${apt.appointmentReference}`}
                          >
                            <FaNotesMedical aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            pages={pages}
            total={total}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      )}

      {/* Status Modal */}
      <Modal
        isOpen={Boolean(updatingApt)}
        onClose={() => !submitting && setUpdatingApt(null)}
        title={
          updatingApt && ['Booked', 'Checked In'].includes(updatingApt.status)
            ? `Update Appointment: ${nextStatus}`
            : `Appointment Notes (${updatingApt?.status || ''})`
        }
        subtitle={
          updatingApt
            ? `Ref ${updatingApt.appointmentReference} • Patient: ${updatingApt.patientId?.name}`
            : ''
        }
      >
        {updatingApt && (
          <>
            {modalError && (
              <div className="alert alert-danger" role="alert">
                <span>{modalError}</span>
              </div>
            )}

            {['Booked', 'Checked In'].includes(updatingApt.status) ? (
              <form onSubmit={handleStatusSubmit}>
                <div className="form-group">
                  <label htmlFor="admin-apt-notes" className="form-label">
                    Reception / Clinical Notes
                  </label>
                  <textarea
                    id="admin-apt-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes, cancellation reason, or check-in instructions..."
                    className="form-textarea"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setUpdatingApt(null)}
                    disabled={submitting}
                    className="btn btn-secondary"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary"
                  >
                    {submitting ? 'Updating...' : `Set Status to ${nextStatus}`}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    marginBottom: '1.25rem',
                    color: '#0f172a',
                    lineHeight: '1.6',
                  }}
                >
                  {updatingApt.notes || 'No notes recorded.'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setUpdatingApt(null)}
                    className="btn btn-primary"
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </Modal>
    </div>
  );
};

export default ManageAppointments;
