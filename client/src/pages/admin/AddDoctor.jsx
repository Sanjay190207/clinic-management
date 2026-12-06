import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import {
  FaArrowLeft,
  FaSave,
  FaExclamationCircle,
} from 'react-icons/fa';

const AddDoctor = () => {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: 'Doctor@123',
    departmentId: '',
    qualification: '',
    experience: 5,
    consultationFee: 120,
    description: '',
    profileImage: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await api.get('/departments');
        if (res.data.success && res.data.departments.length > 0) {
          setDepartments(res.data.departments);
          setFormData((prev) => ({ ...prev, departmentId: res.data.departments[0]._id }));
        }
      } catch {
        setError('Unable to load clinical departments.');
      }
    };
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.phone || !formData.departmentId || !formData.qualification) {
      setError('Please provide all mandatory physician details and credentials.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/doctors', formData);
      if (res.data.success) {
        navigate('/admin/doctors');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create doctor account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto' }}>
      <PageHeader
        eyebrow="Staff Provisioning"
        title="Register New Physician"
        subtitle="Creates both the physician login credentials and their public clinical profile with default Mon–Fri hours."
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
          <div
            style={{
              fontSize: '0.8125rem',
              fontWeight: '700',
              color: '#0f766e',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '1rem',
              borderBottom: '1px solid #f1f5f9',
              paddingBottom: '0.5rem',
            }}
          >
            1. User Account &amp; Access Credentials
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="add-doc-name" className="form-label">Physician Full Name *</label>
              <input
                id="add-doc-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Dr. Arthur Dent"
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="add-doc-email" className="form-label">Email Address (Login) *</label>
              <input
                id="add-doc-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="doctor@carepulse.com"
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="add-doc-phone" className="form-label">Contact Phone Number *</label>
              <input
                id="add-doc-phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1-555-0000"
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="add-doc-pass" className="form-label">Initial Password *</label>
              <input
                id="add-doc-pass"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          <div
            style={{
              fontSize: '0.8125rem',
              fontWeight: '700',
              color: '#0f766e',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              margin: '1.25rem 0 1rem',
              borderBottom: '1px solid #f1f5f9',
              paddingBottom: '0.5rem',
            }}
          >
            2. Professional Profile &amp; Clinical Configuration
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="add-doc-dept" className="form-label">Clinical Department *</label>
              <select
                id="add-doc-dept"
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
              <label htmlFor="add-doc-qual" className="form-label">Degrees &amp; Qualifications *</label>
              <input
                id="add-doc-qual"
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
                placeholder="e.g. MBBS, MD (Cardiology)"
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="add-doc-exp" className="form-label">Experience (Years) *</label>
              <input
                id="add-doc-exp"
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
              <label htmlFor="add-doc-fee" className="form-label">Consultation Fee ($) *</label>
              <input
                id="add-doc-fee"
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
            <label htmlFor="add-doc-img" className="form-label">Profile Image URL</label>
            <input
              id="add-doc-img"
              type="url"
              name="profileImage"
              value={formData.profileImage}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="add-doc-desc" className="form-label">Clinical Biography &amp; Description *</label>
            <textarea
              id="add-doc-desc"
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Detailed doctor background, clinical focus, and achievements..."
              required
              className="form-textarea"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
            <Link to="/admin/doctors" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={loading} className="btn btn-primary">
              <FaSave aria-hidden="true" />
              <span>{loading ? 'Creating Doctor...' : 'Register Physician'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDoctor;
