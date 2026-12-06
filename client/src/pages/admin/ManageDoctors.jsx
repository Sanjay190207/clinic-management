import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import {
  FaUserMd,
  FaPlus,
  FaSearch,
  FaFilter,
  FaEdit,
  FaClock,
  FaToggleOn,
  FaToggleOff,
  FaCheckCircle,
} from 'react-icons/fa';

const DEFAULT_DOCTOR_IMG =
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80';

const ManageDoctors = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'admin';

  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const [docRes, deptRes] = await Promise.all([
        api.get('/doctors?all=true'),
        api.get('/departments?all=true'),
      ]);
      if (docRes.data.success) setDoctors(docRes.data.doctors);
      if (deptRes.data.success) setDepartments(deptRes.data.departments);
    } catch {
      setError('Failed to fetch doctor directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleToggleStatus = async (doc) => {
    if (!isSuperAdmin) return;
    setError('');
    try {
      const res = await api.patch(`/doctors/${doc._id}/status`);
      if (res.data.success) {
        setActionSuccess(
          `Doctor ${doc.userId?.name} has been ${doc.isActive ? 'deactivated' : 'activated'}.`
        );
        fetchDoctors();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const filtered = doctors.filter((doc) => {
    if (selectedDept && doc.departmentId?._id !== selectedDept) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const nameMatch = doc.userId?.name?.toLowerCase().includes(term);
      const emailMatch = doc.userId?.email?.toLowerCase().includes(term);
      const deptMatch = doc.departmentId?.name?.toLowerCase().includes(term);
      return nameMatch || emailMatch || deptMatch;
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Medical Staff"
        title="Physician Management"
        subtitle="Manage doctor profiles, clinical specialties, consultation fees, working hours, and account status."
        actions={
          isSuperAdmin && (
            <Link to="/admin/doctors/new" className="btn btn-primary">
              <FaPlus aria-hidden="true" />
              <span>Add New Physician</span>
            </Link>
          )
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

      {/* Filters */}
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
            <label htmlFor="manage-doc-search" className="form-label">Search Physicians</label>
            <div className="input-with-icon">
              <FaSearch className="input-icon-left" aria-hidden="true" />
              <input
                id="manage-doc-search"
                type="text"
                placeholder="Name, email, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="manage-doc-dept" className="form-label">Department</label>
            <div className="input-with-icon">
              <FaFilter className="input-icon-left" aria-hidden="true" />
              <select
                id="manage-doc-dept"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="form-select"
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>

          {(selectedDept || searchTerm) && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setSelectedDept('');
                  setSearchTerm('');
                }}
                className="btn btn-secondary"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading physician directory..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<FaUserMd size={24} />}
          title="No Physicians Found"
          description="No doctor accounts matched your search or department filter."
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Physician</th>
                  <th>Department</th>
                  <th>Qualifications</th>
                  <th>Experience</th>
                  <th>Fee</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((doc) => (
                  <tr key={doc._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={doc.profileImage || DEFAULT_DOCTOR_IMG}
                          alt={doc.userId?.name}
                          style={{ width: '42px', height: '42px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div>
                          <div style={{ fontWeight: '700', color: '#0f172a' }}>{doc.userId?.name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{doc.userId?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ color: '#0f766e', fontWeight: '600' }}>
                        {doc.departmentId?.name}
                      </span>
                    </td>
                    <td>{doc.qualification}</td>
                    <td>{doc.experience} yrs</td>
                    <td style={{ fontWeight: '700' }} className="tabular-nums">${doc.consultationFee}</td>
                    <td>
                      <StatusBadge status={doc.isActive ? 'Active' : 'Inactive'} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        {isSuperAdmin && (
                          <Link
                            to={`/admin/doctors/edit/${doc._id}`}
                            className="btn btn-secondary btn-sm btn-icon"
                            title="Edit Doctor Profile"
                            aria-label={`Edit ${doc.userId?.name}`}
                          >
                            <FaEdit aria-hidden="true" />
                          </Link>
                        )}
                        <Link
                          to={`/admin/working-hours?doctorId=${doc._id}`}
                          className="btn btn-outline btn-sm btn-icon"
                          title="Configure Working Hours"
                          aria-label={`Configure working hours for ${doc.userId?.name}`}
                        >
                          <FaClock aria-hidden="true" />
                        </Link>
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(doc)}
                            className="btn btn-secondary btn-sm btn-icon"
                            title={doc.isActive ? 'Deactivate Doctor' : 'Activate Doctor'}
                            aria-label={`${doc.isActive ? 'Deactivate' : 'Activate'} ${doc.userId?.name}`}
                            style={{ color: doc.isActive ? '#dc2626' : '#16a34a' }}
                          >
                            {doc.isActive ? <FaToggleOn size={18} /> : <FaToggleOff size={18} />}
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
    </div>
  );
};

export default ManageDoctors;
