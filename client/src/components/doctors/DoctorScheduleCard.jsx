import React from 'react';
import { Link } from 'react-router-dom';
import { formatTime12h } from '../../utils/dateUtils';
import {
  FaCalendarCheck,
  FaClock,
  FaGraduationCap,
  FaBriefcase,
  FaCheckCircle,
} from 'react-icons/fa';

const DEFAULT_DOCTOR_IMG =
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80';

const DoctorScheduleCard = ({ doctor, availability = [] }) => {
  if (!doctor) return null;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
        gap: '2rem',
        alignItems: 'start',
      }}
    >
      {/* Left Column: Profile Card */}
      <div className="card">
        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <img
            src={doctor.profileImage || DEFAULT_DOCTOR_IMG}
            alt={doctor.userId?.name || 'Physician'}
            style={{
              width: '108px',
              height: '108px',
              borderRadius: '14px',
              objectFit: 'cover',
              border: '1px solid #e2e8f0',
              flexShrink: 0,
            }}
          />
          <div>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#0f766e',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {doctor.departmentId?.name}
            </span>
            <h2 style={{ fontSize: '1.5rem', color: '#0f172a', margin: '4px 0 8px' }}>
              {doctor.userId?.name}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#475569', fontSize: '0.875rem', marginBottom: '0.35rem' }}>
              <FaGraduationCap color="#0d9488" aria-hidden="true" />
              <span>{doctor.qualification}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#475569', fontSize: '0.875rem' }}>
              <FaBriefcase color="#0d9488" aria-hidden="true" />
              <span>{doctor.experience} Years Clinical Experience</span>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.0625rem', marginBottom: '0.625rem' }}>Clinical Biography</h3>
          <p style={{ color: '#475569', lineHeight: '1.7', fontSize: '0.9375rem' }}>
            {doctor.description}
          </p>
        </div>

        <div
          style={{
            backgroundColor: '#f0fdfa',
            border: '1px solid #99f6e4',
            borderRadius: '12px',
            padding: '1.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div>
            <span style={{ fontSize: '0.8125rem', color: '#0f766e', fontWeight: '600' }}>
              Outpatient Consultation Fee
            </span>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a' }} className="tabular-nums">
              ${doctor.consultationFee}
            </div>
          </div>
          <Link to={`/patient/book/${doctor._id}`} className="btn btn-primary btn-lg">
            <FaCalendarCheck aria-hidden="true" />
            <span>Book Appointment</span>
          </Link>
        </div>
      </div>

      {/* Right Column: Weekly Schedule & Availability */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.75rem' }}>
          <FaClock color="#0d9488" size={18} aria-hidden="true" />
          <h3 style={{ fontSize: '1.1875rem' }}>Weekly Consultation Hours</h3>
        </div>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1.25rem' }}>
          Available consulting days and standard appointment lengths:
        </p>

        {availability.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '0.9375rem' }}>
            No weekly working hours currently configured.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {availability.map((sched) => (
              <div
                key={sched._id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div style={{ fontWeight: '600', color: '#0f172a' }}>{sched.dayName}</div>
                <div style={{ fontSize: '0.875rem', color: '#0f766e', fontWeight: '600' }}>
                  {formatTime12h(sched.startTime)} – {formatTime12h(sched.endTime)}
                  <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: '500', marginLeft: '8px' }}>
                    ({sched.slotDuration} min slots)
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            marginTop: '1.5rem',
            borderTop: '1px solid #f1f5f9',
            paddingTop: '1rem',
            fontSize: '0.8125rem',
            color: '#475569',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <FaCheckCircle color="#0d9488" aria-hidden="true" />
          <span>Configured break periods are automatically excluded from booking slots.</span>
        </div>
      </div>
    </div>
  );
};

export default DoctorScheduleCard;
