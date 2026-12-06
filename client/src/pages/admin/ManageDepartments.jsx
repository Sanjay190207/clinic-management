import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import {
  FaHospital,
  FaPlus,
  FaEdit,
  FaCheckCircle,
  FaToggleOn,
  FaToggleOff,
} from 'react-icons/fa';

const ManageDepartments = () => {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'admin';

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState('');
  const [error, setError] = useState('');

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/departments?all=true');
      if (res.data.success) {
        setDepartments(res.data.departments);
      }
    } catch {
      setError('Failed to fetch departments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const openAddModal = () => {
    setEditingDept(null);
    setFormName('');
    setFormDesc('');
    setModalError('');
    setIsModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setFormName(dept.name);
    setFormDesc(dept.description);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!formName || !formDesc) {
      setModalError('Please enter both department name and clinical scope.');
      return;
    }

    setSubmitting(true);
    setModalError('');

    try {
      if (editingDept) {
        const res = await api.put(`/departments/${editingDept._id}`, {
          name: formName,
          description: formDesc,
        });
        if (res.data.success) {
          setActionSuccess(`Department '${formName}' updated successfully.`);
        }
      } else {
        const res = await api.post('/departments', {
          name: formName,
          description: formDesc,
        });
        if (res.data.success) {
          setActionSuccess(`Department '${formName}' created successfully.`);
        }
      }
      setIsModalOpen(false);
      fetchDepartments();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Operation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (dept) => {
    if (!isSuperAdmin) return;
    setError('');
    try {
      const res = await api.put(`/departments/${dept._id}`, {
        isActive: !dept.isActive,
      });
      if (res.data.success) {
        setActionSuccess(`Department '${dept.name}' is now ${!dept.isActive ? 'Active' : 'Inactive'}.`);
        fetchDepartments();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle status.');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Clinical Specialties"
        title="Department Management"
        subtitle="Configure medical departments, treatment scopes, and physician associations."
        actions={
          isSuperAdmin && (
            <button type="button" onClick={openAddModal} className="btn btn-primary">
              <FaPlus aria-hidden="true" />
              <span>Add Department</span>
            </button>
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

      {loading ? (
        <LoadingState message="Loading clinical departments..." />
      ) : departments.length === 0 ? (
        <EmptyState
          icon={<FaHospital size={24} />}
          title="No Departments Configured"
          description="Create a medical department to assign specialists and accept bookings."
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Department Name</th>
                  <th>Clinical Scope</th>
                  <th>Doctors Assigned</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => (
                  <tr key={dept._id}>
                    <td style={{ fontWeight: '700', color: '#0f172a' }}>{dept.name}</td>
                    <td style={{ maxWidth: '380px', fontSize: '0.875rem', color: '#475569' }}>
                      {dept.description}
                    </td>
                    <td>
                      <span style={{ fontWeight: '600', color: '#0f766e' }}>
                        {dept.doctorCount ?? 0} Doctor{(dept.doctorCount ?? 0) === 1 ? '' : 's'}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={dept.isActive ? 'Active' : 'Inactive'} />
                    </td>
                    <td>
                      {isSuperAdmin ? (
                        <div style={{ display: 'flex', gap: '0.45rem' }}>
                          <button
                            type="button"
                            onClick={() => openEditModal(dept)}
                            className="btn btn-secondary btn-sm btn-icon"
                            title="Edit Department"
                            aria-label={`Edit ${dept.name}`}
                          >
                            <FaEdit aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(dept)}
                            className="btn btn-secondary btn-sm btn-icon"
                            title={dept.isActive ? 'Deactivate' : 'Activate'}
                            aria-label={`${dept.isActive ? 'Deactivate' : 'Activate'} ${dept.name}`}
                            style={{ color: dept.isActive ? '#dc2626' : '#16a34a' }}
                          >
                            {dept.isActive ? <FaToggleOn size={18} /> : <FaToggleOff size={18} />}
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '0.8125rem' }}>View Only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Department Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !submitting && setIsModalOpen(false)}
        title={editingDept ? 'Edit Department' : 'Add New Department'}
        subtitle="Provide the department title and patient-facing clinical overview."
      >
        {modalError && (
          <div className="alert alert-danger" role="alert">
            <span>{modalError}</span>
          </div>
        )}

        <form onSubmit={handleModalSubmit}>
          <div className="form-group">
            <label htmlFor="dept-name-input" className="form-label">Department Name</label>
            <input
              id="dept-name-input"
              type="text"
              placeholder="e.g. Ophthalmology, Endocrinology..."
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="dept-desc-input" className="form-label">Clinical Scope &amp; Description</label>
            <textarea
              id="dept-desc-input"
              rows={4}
              placeholder="Describe treatment capabilities and clinical services..."
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              required
              className="form-textarea"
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
              {submitting ? 'Saving...' : editingDept ? 'Save Changes' : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageDepartments;
