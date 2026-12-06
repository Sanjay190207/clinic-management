import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import {
  FaCheckCircle,
  FaSave,
  FaExclamationCircle,
} from 'react-icons/fa';

const DEFAULT_DOCTOR_IMG =
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80';

const DoctorProfilePage = () => {
  const [doctor, setDoctor] = useState(null);
  const [formData, setFormData] = useState({
    phone: '',
    qualification: '',
    experience: '',
    description: '',
    profileImage: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await api.get('/dashboard/doctor');
        if (res.data.success) {
          const doc = res.data.data.doctor;
          setDoctor(doc);
          setFormData({
            phone: doc.userId?.phone || '',
            qualification: doc.qualification || '',
            experience: doc.experience || '',
            description: doc.description || '',
            profileImage: doc.profileImage || '',
          });
        }
      } catch {
        setError('Failed to fetch doctor profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoc();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!doctor) return;

    setSaving(true);
    setMessage('');
    setError('');

    try {
      const res = await api.put(`/doctors/${doctor._id}`, {
        phone: formData.phone,
        qualification: formData.qualification,
        experience: Number(formData.experience),
        description: formData.description,
        profileImage: formData.profileImage,
      });

      if (res.data.success) {
        setMessage('Your physician profile has been updated successfully.');
        setDoctor(res.data.doctor);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading physician profile..." />;
  }

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto' }}>
      <PageHeader
        eyebrow="Physician Settings"
        title="Doctor Profile"
        subtitle="Manage your clinical biography, degrees, experience, and outpatient contact details."
      />

      {message && (
        <div className="alert alert-success" role="status">
          <FaCheckCircle size={18} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          <FaExclamationCircle size={18} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="card" style={{ padding: '2rem' }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
            <img
              src={formData.profileImage || DEFAULT_DOCTOR_IMG}
              alt={doctor?.userId?.name}
              style={{
                width: '84px',
                height: '84px',
                borderRadius: '14px',
                objectFit: 'cover',
                border: '2px solid #0d9488',
              }}
            />
            <div>
              <h2 style={{ fontSize: '1.25rem', color: '#0f172a', marginBottom: '0.2rem' }}>
                {doctor?.userId?.name}
              </h2>
              <div style={{ fontSize: '0.875rem', color: '#0f766e', fontWeight: '600', marginBottom: '0.2rem' }}>
                {doctor?.departmentId?.name} Department
              </div>
              <div style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                Consultation Fee: <strong>${doctor?.consultationFee}</strong> (Managed by Clinic Admin)
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="doc-prof-email" className="form-label">Email Address (Read-only)</label>
              <input
                id="doc-prof-email"
                type="email"
                value={doctor?.userId?.email || ''}
                disabled
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="doc-prof-phone" className="form-label">Contact Phone</label>
              <input
                id="doc-prof-phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="doc-prof-qual" className="form-label">Qualifications &amp; Degrees</label>
              <input
                id="doc-prof-qual"
                type="text"
                value={formData.qualification}
                onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="doc-prof-exp" className="form-label">Years of Experience</label>
              <input
                id="doc-prof-exp"
                type="number"
                min={0}
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="doc-prof-img" className="form-label">Profile Image URL</label>
            <input
              id="doc-prof-img"
              type="url"
              placeholder="https://..."
              value={formData.profileImage}
              onChange={(e) => setFormData({ ...formData, profileImage: e.target.value })}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="doc-prof-desc" className="form-label">Biography &amp; Clinical Description</label>
            <textarea
              id="doc-prof-desc"
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              className="form-textarea"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
          >
            <FaSave aria-hidden="true" />
            <span>{saving ? 'Updating Profile...' : 'Save Profile Changes'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default DoctorProfilePage;
