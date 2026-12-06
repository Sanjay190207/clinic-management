import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  FaTachometerAlt,
  FaUserMd,
  FaHistory,
  FaUser,
  FaHospital,
  FaUsers,
  FaCalendarCheck,
  FaClock,
  FaUserShield,
  FaPlusCircle,
  FaCalendarDay,
  FaCalendarWeek,
  FaCalendarPlus,
  FaTimes,
} from 'react-icons/fa';

const Sidebar = ({ isOpen = false, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;
  const getNavClass = ({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`;
  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  const portalLabel =
    role === 'patient'
      ? 'Patient Portal'
      : role === 'doctor'
      ? 'Physician Portal'
      : role === 'admin'
      ? 'Administrator Portal'
      : 'Receptionist Console';

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`dashboard-sidebar ${isOpen ? 'open' : ''}`} aria-label="Portal sidebar">
        {/* Role Tag & User Summary */}
        <div
          style={{
            padding: '0.875rem 1rem',
            marginBottom: '0.75rem',
            backgroundColor: '#f0fdfa',
            borderRadius: '10px',
            border: '1px solid #ccfbf1',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '0.5rem',
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#0f766e', fontWeight: '700', letterSpacing: '0.05em' }}>
              {portalLabel}
            </div>
            <div style={{ fontSize: '0.9375rem', fontWeight: '600', color: '#0f172a', marginTop: '2px' }}>
              {user.name}
            </div>
          </div>
          {isOpen && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="modal-close-btn"
              aria-label="Close navigation menu"
              style={{ width: '30px', height: '30px' }}
            >
              <FaTimes size={12} />
            </button>
          )}
        </div>

        {/* Navigation Links by Role */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
          {/* PATIENT LINKS */}
          {role === 'patient' && (
            <>
              <NavLink to="/patient/dashboard" className={getNavClass} onClick={handleLinkClick}>
                <FaTachometerAlt aria-hidden="true" />
                <span>Overview</span>
              </NavLink>
              <NavLink to="/patient/doctors" className={getNavClass} onClick={handleLinkClick}>
                <FaUserMd aria-hidden="true" />
                <span>Browse Doctors</span>
              </NavLink>
              <NavLink to="/patient/book" className={getNavClass} onClick={handleLinkClick}>
                <FaCalendarPlus aria-hidden="true" />
                <span>Book Appointment</span>
              </NavLink>
              <NavLink to="/patient/appointments" className={getNavClass} onClick={handleLinkClick}>
                <FaCalendarCheck aria-hidden="true" />
                <span>My Appointments</span>
              </NavLink>
              <NavLink to="/patient/history" className={getNavClass} onClick={handleLinkClick}>
                <FaHistory aria-hidden="true" />
                <span>Appointment History</span>
              </NavLink>
              <NavLink to="/patient/profile" className={getNavClass} onClick={handleLinkClick}>
                <FaUser aria-hidden="true" />
                <span>My Profile</span>
              </NavLink>
            </>
          )}

          {/* DOCTOR LINKS */}
          {role === 'doctor' && (
            <>
              <NavLink to="/doctor/dashboard" className={getNavClass} onClick={handleLinkClick}>
                <FaTachometerAlt aria-hidden="true" />
                <span>Doctor Dashboard</span>
              </NavLink>
              <NavLink to="/doctor/today" className={getNavClass} onClick={handleLinkClick}>
                <FaCalendarDay aria-hidden="true" />
                <span>Today&apos;s Schedule</span>
              </NavLink>
              <NavLink to="/doctor/weekly" className={getNavClass} onClick={handleLinkClick}>
                <FaCalendarWeek aria-hidden="true" />
                <span>Weekly Schedule</span>
              </NavLink>
              <NavLink to="/doctor/profile" className={getNavClass} onClick={handleLinkClick}>
                <FaUserMd aria-hidden="true" />
                <span>Doctor Profile</span>
              </NavLink>
            </>
          )}

          {/* ADMIN & RECEPTIONIST LINKS */}
          {['admin', 'receptionist'].includes(role) && (
            <>
              <NavLink to="/admin/dashboard" className={getNavClass} onClick={handleLinkClick}>
                <FaTachometerAlt aria-hidden="true" />
                <span>Overview Stats</span>
              </NavLink>
              <NavLink to="/admin/appointments" className={getNavClass} onClick={handleLinkClick}>
                <FaCalendarCheck aria-hidden="true" />
                <span>Appointments</span>
              </NavLink>
              <NavLink to="/admin/doctors" end className={getNavClass} onClick={handleLinkClick}>
                <FaUserMd aria-hidden="true" />
                <span>Manage Doctors</span>
              </NavLink>
              {role === 'admin' && (
                <NavLink to="/admin/doctors/new" className={getNavClass} onClick={handleLinkClick}>
                  <FaPlusCircle aria-hidden="true" />
                  <span>Add Doctor</span>
                </NavLink>
              )}
              <NavLink to="/admin/departments" className={getNavClass} onClick={handleLinkClick}>
                <FaHospital aria-hidden="true" />
                <span>Departments</span>
              </NavLink>
              <NavLink to="/admin/patients" className={getNavClass} onClick={handleLinkClick}>
                <FaUsers aria-hidden="true" />
                <span>Patients Directory</span>
              </NavLink>
              <NavLink to="/admin/working-hours" className={getNavClass} onClick={handleLinkClick}>
                <FaClock aria-hidden="true" />
                <span>Working Hours</span>
              </NavLink>

              {/* Privileged User Management (Strictly Admin only) */}
              {role === 'admin' && (
                <NavLink to="/admin/users" className={getNavClass} onClick={handleLinkClick}>
                  <FaUserShield aria-hidden="true" />
                  <span>User Accounts</span>
                </NavLink>
              )}
            </>
          )}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
