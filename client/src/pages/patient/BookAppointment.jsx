import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import { getLocalTodayDate, formatReadableDate, formatTime12h } from '../../utils/dateUtils';
import {
  FaCalendarCheck,
  FaClock,
  FaUserMd,
  FaExclamationCircle,
  FaCheckCircle,
  FaArrowLeft,
  FaSun,
  FaCloudSun,
} from 'react-icons/fa';

const DEFAULT_DOCTOR_IMG =
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();

  const [allDoctors, setAllDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(doctorId || '');
  const [doctorDetails, setDoctorDetails] = useState(null);

  const todayStr = getLocalTodayDate();
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const [slotsData, setSlotsData] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reasonForVisit, setReasonForVisit] = useState('');

  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [conflictError, setConflictError] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get('/doctors');
        if (res.data.success) {
          setAllDoctors(res.data.doctors);
          if (!selectedDoctorId && res.data.doctors.length > 0) {
            setSelectedDoctorId(res.data.doctors[0]._id);
          }
        }
      } catch {
        setError('Unable to load the physician list.');
      }
    };
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (!selectedDoctorId) return;
    const fetchDoc = async () => {
      try {
        const res = await api.get(`/doctors/${selectedDoctorId}`);
        if (res.data.success) {
          setDoctorDetails(res.data.doctor);
        }
      } catch {
        // Ignore non-critical error
      }
    };
    fetchDoc();
  }, [selectedDoctorId]);

  const fetchSlots = async () => {
    if (!selectedDoctorId || !selectedDate) return;

    setLoadingSlots(true);
    setError('');
    setSelectedSlot(null);

    try {
      const res = await api.get(`/doctors/${selectedDoctorId}/slots?date=${selectedDate}`);
      if (res.data.success) {
        setSlotsData(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load available appointment slots.');
      setSlotsData(null);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, [selectedDoctorId, selectedDate]);

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');
    setConflictError('');

    if (!selectedDoctorId || !selectedDate || !selectedSlot) {
      setError('Please select a physician, date, and an available time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/appointments', {
        doctorId: selectedDoctorId,
        appointmentDate: selectedDate,
        startTime: selectedSlot.startTime,
        reasonForVisit: reasonForVisit || 'General Medical Consultation',
      });

      if (res.data.success) {
        navigate(`/patient/confirmation/${res.data.appointment._id}`);
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setConflictError(
          err.response?.data?.message ||
            'This slot was just booked by another patient. Availability has been refreshed.'
        );
        fetchSlots();
      } else {
        setError(err.response?.data?.message || 'Failed to book appointment. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const allSlots = slotsData?.slots || [];
  const morningSlots = allSlots.filter((s) => Number(s.startTime.split(':')[0]) < 12);
  const afternoonSlots = allSlots.filter((s) => Number(s.startTime.split(':')[0]) >= 12);

  const renderSlotGroup = (title, icon, groupSlots) => {
    if (groupSlots.length === 0) return null;
    return (
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8125rem', fontWeight: '700', color: '#475569', textTransform: 'uppercase', marginBottom: '0.625rem' }}>
          {icon}
          <span>{title}</span>
        </div>
        <div className="slot-grid">
          {groupSlots.map((slot) => {
            const isSelected = selectedSlot?.startTime === slot.startTime;
            const stateClass = isSelected
              ? 'selected'
              : slot.isAvailable
              ? 'available'
              : 'unavailable';

            return (
              <button
                key={slot.startTime}
                type="button"
                disabled={!slot.isAvailable}
                onClick={() => setSelectedSlot(slot)}
                className={`slot-pill ${stateClass}`}
                title={`${formatTime12h(slot.startTime)} - ${slot.reason}`}
                aria-pressed={isSelected}
              >
                <span style={{ fontSize: '0.875rem', fontWeight: '700' }}>
                  {formatTime12h(slot.startTime)}
                </span>
                <span style={{ fontSize: '0.6875rem', fontWeight: '600', opacity: isSelected ? 0.95 : 0.85 }}>
                  {isSelected ? 'Selected' : slot.isAvailable ? 'Open' : slot.reason}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const step1Done = Boolean(selectedDoctorId && selectedDate);
  const step2Done = Boolean(selectedSlot);

  return (
    <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
      <PageHeader
        eyebrow="Online Scheduling"
        title="Book Clinical Appointment"
        subtitle="Follow the 3 simple steps below to choose your physician, date, and open time slot."
        actions={
          <Link to="/patient/doctors" className="btn btn-secondary btn-sm">
            <FaArrowLeft aria-hidden="true" />
            <span>Back to Doctors</span>
          </Link>
        }
      />

      {/* 3-Step Visual Progress Indicator */}
      <div className="step-bar" aria-label="Booking progress">
        <div className={`step-item ${step1Done ? 'completed' : 'active'}`}>
          <div className="step-num">{step1Done ? <FaCheckCircle size={13} /> : '1'}</div>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#0f172a' }}>Doctor &amp; Date</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Choose specialist &amp; day</div>
          </div>
        </div>
        <div className={`step-item ${step2Done ? 'completed' : step1Done ? 'active' : ''}`}>
          <div className="step-num">{step2Done ? <FaCheckCircle size={13} /> : '2'}</div>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#0f172a' }}>Select Time Slot</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Pick any open slot</div>
          </div>
        </div>
        <div className={`step-item ${step2Done ? 'active' : ''}`}>
          <div className="step-num">3</div>
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#0f172a' }}>Confirm Visit</div>
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Get reference code</div>
          </div>
        </div>
      </div>

      {conflictError && (
        <div className="alert alert-danger" role="alert">
          <FaExclamationCircle size={18} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
          <div>
            <strong>Booking Conflict: </strong>
            <span>{conflictError}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          <FaExclamationCircle size={18} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.75rem',
          alignItems: 'flex-start',
        }}
      >
        {/* Left Column: Doctor & Date Selection */}
        <div className="card">
          <h2 style={{ fontSize: '1.125rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FaUserMd color="#0d9488" aria-hidden="true" />
            <span>Step 1: Select Physician &amp; Date</span>
          </h2>

          <div className="form-group">
            <label htmlFor="book-doctor" className="form-label">Consulting Physician</label>
            <select
              id="book-doctor"
              value={selectedDoctorId}
              onChange={(e) => {
                setConflictError('');
                setSelectedDoctorId(e.target.value);
              }}
              className="form-select"
            >
              {allDoctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.userId?.name} – {doc.departmentId?.name} (${doc.consultationFee})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="book-date" className="form-label">Appointment Date</label>
            <input
              id="book-date"
              type="date"
              min={todayStr}
              value={selectedDate}
              onChange={(e) => {
                setConflictError('');
                setSelectedDate(e.target.value);
              }}
              className="form-input"
            />
            <span className="form-hint">
              Choose today or any upcoming clinic operating day (Monday–Friday).
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="book-reason" className="form-label">Reason for Visit (Optional)</label>
            <textarea
              id="book-reason"
              rows={3}
              placeholder="Briefly describe your symptoms or checkup goal (e.g. annual checkup, follow-up)..."
              value={reasonForVisit}
              onChange={(e) => setReasonForVisit(e.target.value)}
              className="form-textarea"
            />
          </div>

          {doctorDetails && (
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '1rem',
                display: 'flex',
                gap: '0.875rem',
                alignItems: 'center',
              }}
            >
              <img
                src={doctorDetails.profileImage || DEFAULT_DOCTOR_IMG}
                alt={doctorDetails.userId?.name}
                style={{ width: '56px', height: '56px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
              />
              <div>
                <div style={{ fontWeight: '700', color: '#0f172a' }}>{doctorDetails.userId?.name}</div>
                <div style={{ fontSize: '0.8125rem', color: '#0f766e', fontWeight: '600' }}>
                  {doctorDetails.departmentId?.name}
                </div>
                <div style={{ fontSize: '0.78125rem', color: '#475569' }}>
                  Fee: <strong>${doctorDetails.consultationFee}</strong> &bull; {doctorDetails.qualification}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Available Time Slots & Confirmation */}
        <div className="card">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <h2 style={{ fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FaClock color="#0d9488" aria-hidden="true" />
              <span>Step 2: Available Time Slots</span>
            </h2>
            {slotsData && typeof slotsData.availableSlotsCount === 'number' && (
              <span style={{ fontSize: '0.78125rem', fontWeight: '700', color: '#0f766e', backgroundColor: '#f0fdfa', padding: '2px 8px', borderRadius: '9999px', border: '1px solid #ccfbf1' }}>
                {slotsData.availableSlotsCount} open
              </span>
            )}
          </div>

          <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1rem' }}>
            {formatReadableDate(selectedDate)}
            {slotsData?.slotDuration ? ` • ${slotsData.slotDuration}-minute consultations` : ''}
          </p>

          {/* Slot Color Legend */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', fontSize: '0.75rem', color: '#475569', marginBottom: '1.25rem', paddingBottom: '0.875rem', borderBottom: '1px solid #f1f5f9' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#f0fdfa', border: '1px solid #99f6e4' }} />
              Open
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#0d9488' }} />
              Selected
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1' }} />
              Booked / Break / Past
            </span>
          </div>

          {loadingSlots ? (
            <LoadingState message="Checking doctor's live schedule..." />
          ) : !slotsData || allSlots.length === 0 ? (
            <div className="alert alert-warning" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '1.5rem' }}>
              <strong style={{ fontSize: '1rem' }}>No Consultations Available on This Date</strong>
              <span style={{ fontSize: '0.875rem' }}>
                {slotsData?.message || 'This doctor does not have scheduled consultation hours on this day. Please pick another date.'}
              </span>
            </div>
          ) : (
            <div>
              <div style={{ maxHeight: '320px', overflowY: 'auto', paddingRight: '4px', marginBottom: '1.25rem' }}>
                {renderSlotGroup('Morning Slots', <FaSun color="#f59e0b" aria-hidden="true" />, morningSlots)}
                {renderSlotGroup('Afternoon Slots', <FaCloudSun color="#0d9488" aria-hidden="true" />, afternoonSlots)}
              </div>

              {/* Step 3 Summary */}
              {selectedSlot ? (
                <div
                  style={{
                    backgroundColor: '#f0fdfa',
                    border: '1px solid #99f6e4',
                    borderRadius: '10px',
                    padding: '1.125rem',
                    marginBottom: '1.125rem',
                  }}
                >
                  <div style={{ fontSize: '0.78125rem', fontWeight: '700', color: '#0f766e', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                    Step 3: Review &amp; Confirm Booking
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#0f172a', marginBottom: '0.2rem' }}>
                    <strong>Date:</strong> {formatReadableDate(selectedDate)}
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#0f172a', marginBottom: '0.2rem' }}>
                    <strong>Time:</strong> {formatTime12h(selectedSlot.startTime)} – {formatTime12h(selectedSlot.endTime)} ({slotsData?.slotDuration || 30} mins)
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#0f172a' }}>
                    <strong>Consultation Fee:</strong> ${doctorDetails?.consultationFee ?? 100}
                  </div>
                </div>
              ) : (
                <div className="alert alert-info" style={{ marginBottom: '1.125rem' }}>
                  <span>Select any open time slot above to review your summary and confirm.</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleBooking}
                disabled={!selectedSlot || submitting}
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
              >
                <FaCalendarCheck aria-hidden="true" />
                <span>{submitting ? 'Confirming Appointment...' : 'Confirm Appointment'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;
