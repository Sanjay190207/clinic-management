import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import StatusBadge from '../../components/common/StatusBadge';
import {
  FaUserShield,
  FaPlus,
  FaSearch,
  FaFilter,
  FaToggleOn,
  FaToggleOff,
  FaCheckCircle,
  FaExclamationCircle,
} from 'react-icons/fa';

const ManageUsers = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState('');
  const [error, setError] = useState('');

  // Add User Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'receptionist',
  });
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (roleFilter) params.append('role', roleFilter);
      if (searchTerm) params.append('search', searchTerm);
      params.append('page', String(page));
      params.append('limit', '15');

      const res = await api.get(`/users?${params.toString()}`);
      if (res.data.success) {
        setUsers(res.data.users);
        setPages(res.data.pages || 1);
        setTotal(res.data.total || 0);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch user accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, searchTerm, page]);

  const handleToggleStatus = async (userObj) => {
    if (userObj._id === currentUser.id || userObj._id === currentUser._id) {
      setError('You cannot deactivate your own administrative account.');
      return;
    }

    setError('');
    try {
      const res = await api.patch(`/users/${userObj._id}/status`);
      if (res.data.success) {
        setActionSuccess(
          `User ${userObj.name} has been ${res.data.user.isActive ? 'activated' : 'deactivated'}.`
        );
        fetchUsers();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle account status.');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      setModalError('Please provide all required account fields.');
      return;
    }

    setSubmitting(true);
    setModalError('');

    try {
      const res = await api.post('/users', formData);
      if (res.data.success) {
        setActionSuccess(`Account created for ${formData.name} with role '${formData.role}'.`);
        setIsModalOpen(false);
        setFormData({
          name: '',
          email: '',
          phone: '',
          password: '',
          role: 'receptionist',
        });
        fetchUsers();
      }
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to create user account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Administrator Only"
        title="User Account Management"
        subtitle="Manage patient, physician, receptionist, and administrator accounts across the clinic."
        actions={
          <button
            type="button"
            onClick={() => {
              setIsModalOpen(true);
              setModalError('');
            }}
            className="btn btn-primary"
          >
            <FaPlus aria-hidden="true" />
            <span>Create Staff Account</span>
          </button>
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
          <FaExclamationCircle size={16} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Toolbar */}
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
            <label htmlFor="users-search" className="form-label">Search Users</label>
            <div className="input-with-icon">
              <FaSearch className="input-icon-left" aria-hidden="true" />
              <input
                id="users-search"
                type="text"
                placeholder="Name, email, or phone..."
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
            <label htmlFor="users-role-filter" className="form-label">Filter by Role</label>
            <div className="input-with-icon">
              <FaFilter className="input-icon-left" aria-hidden="true" />
              <select
                id="users-role-filter"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="form-select"
              >
                <option value="">All Roles</option>
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="receptionist">Receptionist</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>

          {(roleFilter || searchTerm) && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setRoleFilter('');
                  setSearchTerm('');
                  setPage(1);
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
        <LoadingState message="Loading user accounts..." />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<FaUserShield size={24} />}
          title="No Users Found"
          description="No accounts matched the selected role or search query."
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Assigned Role</th>
                  <th>Status</th>
                  <th>Created On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u._id === currentUser.id || u._id === currentUser._id;
                  return (
                    <tr key={u._id}>
                      <td style={{ fontWeight: '700', color: '#0f172a' }}>
                        {u.name}{' '}
                        {isSelf && <span style={{ color: '#0f766e', fontSize: '0.75rem' }}>(You)</span>}
                      </td>
                      <td>{u.email}</td>
                      <td>{u.phone}</td>
                      <td>
                        <span className={`status-badge role-${u.role}`}>{u.role}</span>
                      </td>
                      <td>
                        <StatusBadge status={u.isActive ? 'Active' : 'Inactive'} />
                      </td>
                      <td style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(u)}
                            className="btn btn-secondary btn-sm btn-icon"
                            title={u.isActive ? 'Deactivate Account' : 'Activate Account'}
                            aria-label={`${u.isActive ? 'Deactivate' : 'Activate'} ${u.name}`}
                            style={{ color: u.isActive ? '#dc2626' : '#16a34a' }}
                          >
                            {u.isActive ? <FaToggleOn size={18} /> : <FaToggleOff size={18} />}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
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

      {/* Create Staff Account Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !submitting && setIsModalOpen(false)}
        title="Create Staff Account"
        subtitle="Provision a new front-desk receptionist or administrator login."
      >
        {modalError && (
          <div className="alert alert-danger" role="alert">
            <span>{modalError}</span>
          </div>
        )}

        <form onSubmit={handleCreateUser}>
          <div className="form-group">
            <label htmlFor="staff-name" className="form-label">Full Name</label>
            <input
              id="staff-name"
              type="text"
              placeholder="e.g. Maria Gonzalez"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="staff-email" className="form-label">Email Address (Login)</label>
            <input
              id="staff-email"
              type="email"
              placeholder="staff@carepulse.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="staff-phone" className="form-label">Contact Phone</label>
            <input
              id="staff-phone"
              type="tel"
              placeholder="+1-555-0100"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="staff-role" className="form-label">Assigned Role</label>
            <select
              id="staff-role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="form-select"
            >
              <option value="receptionist">Receptionist (Front Desk)</option>
              <option value="admin">Administrator (Full Access)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="staff-pass" className="form-label">Password</label>
            <input
              id="staff-pass"
              type="password"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              className="form-input"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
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
              {submitting ? 'Creating...' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageUsers;
