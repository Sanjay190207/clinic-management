import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import LoadingState from '../../components/common/LoadingState';
import StatusBadge from '../../components/common/StatusBadge';
import { formatReadableDate, formatTime12h } from '../../utils/dateUtils';
import {
  FaUsers,
  FaUserMd,
  FaHospital,
  FaCalendarCheck,
  FaCalendarDay,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaPlus,
  FaArrowRight,
} from 'react-icons/fa';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isSuperAdmin = user?.role === 'admin';

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get('/dashboard/admin');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch {
        setError('Failed to fetch clinic analytics.');
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (loading) {
    return <LoadingState message="Loading clinic overview..." />;
  }

  const stats = data?.stats || {};
  const recent = data?.recentAppointments || [];

  return (
    <div>
      <PageHeader
        eyebrow={isSuperAdmin ? 'Administrator Portal' : 'Receptionist Console'}
        title="CarePulse Clinic Overview"
        subtitle="Real-time clinic activity across appointments, physicians, specialties, and patient registrations."
        actions={
          <>
            <Link to="/admin/appointments" className="btn btn-primary">
              <FaCalendarCheck aria-hidden="true" />
              <span>Manage Appointments</span>
            </Link>
            {isSuperAdmin && (
              <Link to="/admin/doctors/new" className="btn btn-secondary">
                <FaPlus aria-hidden="true" />
                <span>Add Doctor</span>
              </Link>
            )}
          </>
        }
      />

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* Clinic Capacity Stats */}
      <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
        <StatCard icon={<FaUsers size={20} />} value={stats.totalPatients || 0} label="Registered Patients" tone="teal" />
        <StatCard icon={<FaUserMd size={20} />} value={stats.totalDoctors || 0} label="Active Physicians" tone="sky" />
        <StatCard icon={<FaHospital size={20} />} value={stats.totalDepartments || 0} label="Active Departments" tone="amber" />
        <StatCard icon={<FaCalendarCheck size={20} />} value={stats.totalAppointments || 0} label="Total Appointments" tone="slate" />
      </div>

      {/* Appointment Status Breakdown */}
      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <StatCard icon={<FaCalendarDay size={20} />} value={stats.todayAppointments || 0} label="Today's Visits" tone="teal" />
        <StatCard icon={<FaClock size={20} />} value={stats.upcomingAppointments || 0} label="Upcoming Active" tone="sky" />
        <StatCard icon={<FaCheckCircle size={20} />} value={stats.completedAppointments || 0} label="Completed" tone="green" />
        <StatCard icon={<FaTimesCircle size={20} />} value={stats.cancelledAppointments || 0} label="Cancelled" tone="red" />
      </div>

      {/* Recent Clinic Activity */}
      <div className="card">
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
          <div>
            <h2 style={{ fontSize: '1.1875rem' }}>Recent Booking Activity</h2>
            <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
              Latest outpatient appointment requests and status updates
            </p>
          </div>
          <Link to="/admin/appointments" className="btn btn-outline btn-sm">
            <span>View All ({stats.totalAppointments || 0})</span>
            <FaArrowRight size={10} aria-hidden="true" />
          </Link>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Patient</th>
                <th>Physician</th>
                <th>Department</th>
                <th>Appointment Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((apt) => (
                <tr key={apt._id}>
                  <td style={{ fontWeight: '700', color: '#0f172a' }}>{apt.appointmentReference}</td>
                  <td>{apt.patientId?.name || 'Patient'}</td>
                  <td>{apt.doctorId?.userId?.name || 'Doctor'}</td>
                  <td>
                    <span style={{ color: '#0f766e', fontWeight: '500' }}>
                      {apt.departmentId?.name || '-'}
                    </span>
                  </td>
                  <td>{formatReadableDate(apt.appointmentDate)}</td>
                  <td>{formatTime12h(apt.startTime)}</td>
                  <td><StatusBadge status={apt.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
