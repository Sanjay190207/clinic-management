import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { formatTime12h } from '../../utils/dateUtils';
import { FaCheckCircle, FaEdit } from 'react-icons/fa';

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

const DoctorWeeklySchedule = () => {
  const [doctor, setDoctor] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState('');
  const [error, setError] = useState('');

  // Editing modal state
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

  const fetchSchedule = async () => {
    try {
      const dashRes = await api.get('/dashboard/doctor');
      if (dashRes.data.success) {
        setDoctor(dashRes.data.data.doctor);
        setSchedules(dashRes.data.data.weeklySchedules || []);
      }
    } catch {
      setError('Failed to fetch doctor schedule.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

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
    if (!doctor || !editingDay) return;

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

      const res = await api.post(`/doctors/${doctor._id}/availability`, payload);
      if (res.data.success) {
        setActionSuccess(`Schedule for ${editingDay} updated successfully.`);
        setEditingDay(null);
        fetchSchedule();
      }
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to update schedule.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading weekly availability schedule..." />;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Availability"
        title="Weekly Working Hours"
        subtitle="Configure your consultation shift hours, appointment slot intervals, and protected break periods."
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

      <div className="card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Day of Week</th>
                <th>Status</th>
                <th>Working Hours</th>
                <th>Slot Duration</th>
                <th>Break Period</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {days.map((dayName) => {
                const dayIndex = dayIndexMap[dayName];
                const sched = schedules.find((s) => s.dayOfWeek === dayIndex);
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

      {/* Edit Schedule Modal */}
      <Modal
        isOpen={Boolean(editingDay)}
        onClose={() => !saving && setEditingDay(null)}
        title={`Configure ${editingDay || ''} Schedule`}
        subtitle="Set working shift times, consultation duration, and break periods."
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
                    Available for appointments on {editingDay}
                  </span>
                </label>
              </div>

              {editForm.isAvailable && (
                <>
                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="form-group">
                      <label htmlFor="doc-shift-start" className="form-label">Shift Start Time</label>
                      <input
                        id="doc-shift-start"
                        type="time"
                        value={editForm.startTime}
                        onChange={(e) => setEditForm({ ...editForm, startTime: e.target.value })}
                        required
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="doc-shift-end" className="form-label">Shift End Time</label>
                      <input
                        id="doc-shift-end"
                        type="time"
                        value={editForm.endTime}
                        onChange={(e) => setEditForm({ ...editForm, endTime: e.target.value })}
                        required
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="doc-slot-dur" className="form-label">Slot Duration (Minutes)</label>
                    <select
                      id="doc-slot-dur"
                      value={editForm.slotDuration}
                      onChange={(e) => setEditForm({ ...editForm, slotDuration: Number(e.target.value) })}
                      className="form-select"
                    >
                      <option value={15}>15 Minutes</option>
                      <option value={20}>20 Minutes</option>
                      <option value={30}>30 Minutes (Standard)</option>
                      <option value={45}>45 Minutes</option>
                      <option value={60}>60 Minutes</option>
                    </select>
                  </div>

                  <div className="grid-2" style={{ gap: '1rem' }}>
                    <div className="form-group">
                      <label htmlFor="doc-brk-start" className="form-label">Lunch Break Start</label>
                      <input
                        id="doc-brk-start"
                        type="time"
                        value={editForm.breakStart}
                        onChange={(e) => setEditForm({ ...editForm, breakStart: e.target.value })}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="doc-brk-end" className="form-label">Lunch Break End</label>
                      <input
                        id="doc-brk-end"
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
                  {saving ? 'Saving Schedule...' : 'Save Schedule'}
                </button>
              </div>
            </form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default DoctorWeeklySchedule;
