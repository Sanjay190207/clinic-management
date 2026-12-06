import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { formatTime12h } from '../../utils/dateUtils';
import {
  FaUserMd,
  FaCheckCircle,
  FaEdit,
} from 'react-icons/fa';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const dayIndexMap = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 0,
};

const ManageWorkingHours = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDoctorId = searchParams.get('doctorId') || '';

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(initialDoctorId);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');
  const [error, setError] = useState('');

  // Edit Day Modal state
  const [editingDay, setEditingDay] = useState(null);
  const [editForm, setEditForm] = useState({
    startTime: '09:00',
    endTime: '17:00',
    slotDuration: 30,
    breakStart: '13:00',
    breakEnd: '14:00',
    isAvailable: true,
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get('/doctors?all=true');
        if (res.data.success && res.data.doctors.length > 0) {
          setDoctors(res.data.doctors);
          if (!selectedDoctorId) {
            setSelectedDoctorId(res.data.doctors[0]._id);
          }
        }
      } catch {
        setError('Failed to fetch doctor directory.');
      }
    };
    fetchDoctors();
  }, []);

  const fetchDoctorSchedules = async () => {
    if (!selectedDoctorId) return;

    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/doctors/${selectedDoctorId}/availability`);
      if (res.data.success) {
        setSchedules(res.data.availability || []);
      }
    } catch {
      setError('Failed to load doctor schedules.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorSchedules();
    if (selectedDoctorId) {
      setSearchParams({ doctorId: selectedDoctorId });
    }
  }, [selectedDoctorId]);

  const startEdit = (dayName) => {
    const dayOfWeek = dayIndexMap[dayName];
    const existing = schedules.find((s) => s.dayOfWeek === dayOfWeek);

    setEditingDay(dayName);
    setSaveError('');
    if (existing) {
      setEditForm({
        startTime: existing.startTime,
        endTime: existing.endTime,
        slotDuration: existing.slotDuration,
        breakStart: existing.breakPeriods?.[0]?.startTime || '13:00',
        breakEnd: existing.breakPeriods?.[0]?.endTime || '14:00',
        isAvailable: existing.isAvailable,
      });
    } else {
      setEditForm({
        startTime: '09:00',
        endTime: '17:00',
        slotDuration: 30,
        breakStart: '13:00',
        breakEnd: '14:00',
        isAvailable: false,
      });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selectedDoctorId || !editingDay) return;

    setSaving(true);
    setSaveError('');

    try {
      const dayOfWeek = dayIndexMap[editingDay];
      const payload = {
        dayOfWeek,
        startTime: editForm.startTime,
        endTime: editForm.endTime,
        slotDuration: Number(editForm.slotDuration),
        isAvailable: editForm.isAvailable,
        breakPeriods:
          editForm.breakStart && editForm.breakEnd
            ? [{ startTime: editForm.breakStart, endTime: editForm.breakEnd, reason: 'Lunch Break' }]
            : [],
      };

      const res = await api.post(`/doctors/${selectedDoctorId}/availability`, payload);
      if (res.data.success) {
        setActionSuccess(`Operating schedule for ${editingDay} saved successfully.`);
        setEditingDay(null);
        fetchDoctorSchedules();
      }
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to save working hours.');
    } finally {
      setSaving(false);
    }
  };

  const selectedDoctorObj = doctors.find((d) => d._id === selectedDoctorId);

  return (
    <div>
      <PageHeader
        eyebrow="Schedule Rules"
        title="Working Hours & Slot Intervals"
        subtitle="Configure physician shift times, slot durations, and protected break periods."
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

      {/* Select Doctor Bar */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <label htmlFor="wh-doc-select" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f766e', fontWeight: '600' }}>
            <FaUserMd aria-hidden="true" />
            <span>Select Physician:</span>
          </label>

          <div style={{ flex: 1, minWidth: '260px' }}>
            <select
              id="wh-doc-select"
              value={selectedDoctorId}
              onChange={(e) => {
                setActionSuccess('');
                setSelectedDoctorId(e.target.value);
              }}
              className="form-select"
            >
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.userId?.name} – {d.departmentId?.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading schedule data..." />
      ) : (
        <div className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid #f1f5f9',
              paddingBottom: '1rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.125rem' }}>
                Weekly Schedule: {selectedDoctorObj?.userId?.name || 'Physician'}
              </h2>
              <span style={{ fontSize: '0.8125rem', color: '#0f766e', fontWeight: '600' }}>
                {selectedDoctorObj?.departmentId?.name} Department
              </span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Status</th>
                  <th>Working Hours</th>
                  <th>Slot Duration</th>
                  <th>Break Period</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {days.map((dayName) => {
                  const dayOfWeek = dayIndexMap[dayName];
                  const sched = schedules.find((s) => s.dayOfWeek === dayOfWeek);
                  const isAvail = sched && sched.isAvailable;

                  return (
                    <tr key={dayName}>
                      <td style={{ fontWeight: '700', color: '#0f172a' }}>{dayName}</td>
                      <td>
                        <StatusBadge status={isAvail ? 'Active' : 'Inactive'} />
                      </td>
                      <td>
                        {isAvail ? (
                          <span style={{ fontWeight: '600', color: '#0f766e' }}>
                            {formatTime12h(sched.startTime)} – {formatTime12h(sched.endTime)}
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>Day Off</span>
                        )}
                      </td>
                      <td>{isAvail ? `${sched.slotDuration} mins` : '—'}</td>
                      <td>
                        {isAvail && sched.breakPeriods?.length > 0 ? (
                          <span style={{ color: '#b45309', fontSize: '0.8125rem', fontWeight: '500' }}>
                            {formatTime12h(sched.breakPeriods[0].startTime)} – {formatTime12h(sched.breakPeriods[0].endTime)}
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>None</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => startEdit(dayName)}
                          className="btn btn-secondary btn-sm"
                        >
                          <FaEdit aria-hidden="true" />
                          <span>Configure</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={Boolean(editingDay)}
        onClose={() => !saving && setEditingDay(null)}
        title={`Configure Working Hours: ${editingDay || ''}`}
        subtitle={`Physician: ${selectedDoctorObj?.userId?.name || ''}`}
      >
        {editingDay && (
          <>
            {saveError && (
              <div className="alert alert-danger" role="alert">
                <span>{saveError}</span>
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={editForm.isAvailable}
                    onChange={(e) => setEditForm({ ...editForm, isAvailable: e.target.checked })}
                    style={{ width: '18px', height: '18px', accentColor: '#0d9488' }}
                  />
                  <span style={{ fontWeight: '600', color: '#0f172a' }}>
                    Physician is available for appointments on {editingDay}
                  </span>
                </label>
              </div>

              {editForm.isAvailable && (
                <>
                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="form-group">
                      <label htmlFor="wh-shift-start" className="form-label">Shift Start</label>
                      <input
                        id="wh-shift-start"
                        type="time"
                        value={editForm.startTime}
                        onChange={(e) => setEditForm({ ...editForm, startTime: e.target.value })}
                        required
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="wh-shift-end" className="form-label">Shift End</label>
                      <input
                        id="wh-shift-end"
                        type="time"
                        value={editForm.endTime}
                        onChange={(e) => setEditForm({ ...editForm, endTime: e.target.value })}
                        required
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="wh-slot-dur" className="form-label">Slot Duration (Minutes)</label>
                    <select
                      id="wh-slot-dur"
                      value={editForm.slotDuration}
                      onChange={(e) => setEditForm({ ...editForm, slotDuration: Number(e.target.value) })}
                      className="form-select"
                    >
                      <option value={15}>15 Minutes</option>
                      <option value={20}>20 Minutes</option>
                      <option value={30}>30 Minutes</option>
                      <option value={45}>45 Minutes</option>
                      <option value={60}>60 Minutes</option>
                    </select>
                  </div>

                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="form-group">
                      <label htmlFor="wh-brk-start" className="form-label">Lunch Break Start</label>
                      <input
                        id="wh-brk-start"
                        type="time"
                        value={editForm.breakStart}
                        onChange={(e) => setEditForm({ ...editForm, breakStart: e.target.value })}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="wh-brk-end" className="form-label">Lunch Break End</label>
                      <input
                        id="wh-brk-end"
                        type="time"
                        value={editForm.breakEnd}
                        onChange={(e) => setEditForm({ ...editForm, breakEnd: e.target.value })}
                        className="form-input"
                      />
                    </div>
                  </div>
                </>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button
                  type="button"
                  onClick={() => setEditingDay(null)}
                  disabled={saving}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                >
                  {saving ? 'Saving...' : 'Save Configuration'}
                </button>
              </div>
            </form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default ManageWorkingHours;
