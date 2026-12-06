import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import {
  FaArrowLeft,
  FaSave,
  FaExclamationCircle,
} from 'react-icons/fa';

const EditDoctor = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    departmentId: '',
    qualification: '',
    experience: 0,
    consultationFee: 0,
    description: '',
    profileImage: '',
    isActive: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [docRes, deptRes] = await Promise.all([
          api.get(`/doctors/${id}`),
          api.get('/departments?all=true'),
        ]);

        if (deptRes.data.success) {
          setDepartments(deptRes.data.departments);
        }

        if (docRes.data.success) {
          const doc = docRes.data.doctor;
          setFormData({
            name: doc.userId?.name || '',
            phone: doc.userId?.phone || '',
            departmentId: doc.departmentId?._id || '',
            qualification: doc.qualification || '',
            experience: doc.experience || 0,
            consultationFee: doc.consultationFee || 0,
            description: doc.description || '',
            profileImage: doc.profileImage || '',
            isActive: doc.isActive,
          });
        }
      } catch {
        setError('Failed to load physician details.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [id]);

  const handleChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: val });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    setSaving(true);
    try {
      const res = await api.put(`/doctors/${id}`, {
        name: formData.name,
        phone: formData.phone,
        departmentId: formData.departmentId,
        qualification: formData.qualification,
        experience: Number(formData.experience),
        consultationFee: Number(formData.consultationFee),
        description: formData.description,
        profileImage: formData.profileImage,
        isActive: formData.isActive,
      });

      if (res.data.success) {
        navigate('/admin/doctors');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update physician profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading physician profile..." />;
  }

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto' }}>
      <PageHeader
        eyebrow="Physician Settings"
        title="Edit Physician Profile"
        subtitle="Update department assignment, consultation fee, credentials, and active status."
        actions={
          <Link to="/admin/doctors" className="btn btn-secondary btn-sm">
            <FaArrowLeft aria-hidden="true" />
            <span>Back to Physicians</span>
          </Link>
        }
      />

      {error && (
        <div className="alert alert-danger" role="alert">
          <FaExclamationCircle size={18} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="card" style={{ padding: '2rem' }}>
        <form onSubmit={handleSubmit}>
          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="edit-doc-name" className="form-label">Full Name</label>
              <input
                id="edit-doc-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-doc-phone" className="form-label">Contact Phone</label>
              <input
                id="edit-doc-phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="edit-doc-dept" className="form-label">Department</label>
              <select
                id="edit-doc-dept"
                name="departmentId"
                value={formData.departmentId}
                onChange={handleChange}
                required
                className="form-select"
              >
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="edit-doc-qual" className="form-label">Qualifications</label>
              <input
                id="edit-doc-qual"
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="edit-doc-exp" className="form-label">Years of Experience</label>
              <input
                id="edit-doc-exp"
                type="number"
                min={0}
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-doc-fee" className="form-label">Consultation Fee ($)</label>
              <input
                id="edit-doc-fee"
                type="number"
                min={0}
                name="consultationFee"
                value={formData.consultationFee}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="edit-doc-img" className="form-label">Profile Image URL</label>
            <input
              id="edit-doc-img"
              type="url"
              name="profileImage"
              value={formData.profileImage}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="edit-doc-desc" className="form-label">Clinical Description</label>
            <textarea
              id="edit-doc-desc"
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              className="form-textarea"
            />
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                style={{ width: '18px', height: '18px', accentColor: '#0d9488' }}
              />
              <span style={{ fontWeight: '600', color: '#0f172a' }}>
                Active for Outpatient Appointments
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <Link to="/admin/doctors" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={saving} className="btn btn-primary">
              <FaSave aria-hidden="true" />
              <span>{saving ? 'Updating...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDoctor;
