import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaCheckCircle,
  FaExclamationCircle,
  FaSave,
  FaShieldAlt,
} from 'react-icons/fa';

const PatientProfile = () => {
  const { user, updateUserState } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!name || !phone) {
      setError('Please provide both your full name and contact phone number.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.put('/patients/profile', { name, phone });
      if (res.data.success) {
        setMessage('Your profile information has been updated.');
        updateUserState({ name, phone });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <PageHeader
        eyebrow="Account Settings"
        title="My Patient Profile"
        subtitle="Keep your contact details up to date for clinic reception and appointment coordination."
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
          <div className="form-group">
            <label htmlFor="profile-name" className="form-label">Full Name</label>
            <div className="input-with-icon">
              <FaUser className="input-icon-left" aria-hidden="true" />
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="profile-email" className="form-label">Email Address (Read-only)</label>
            <div className="input-with-icon">
              <FaEnvelope className="input-icon-left" aria-hidden="true" />
              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                disabled
                className="form-input"
              />
            </div>
            <span className="form-hint">
              Your verified login email cannot be changed directly online. Contact clinic reception if needed.
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="profile-phone" className="form-label">Contact Phone Number</label>
            <div className="input-with-icon">
              <FaPhone className="input-icon-left" aria-hidden="true" />
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
            <FaShieldAlt size={18} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
            <span>
              Your contact information is protected and accessible only to authorized clinic staff and consulting physicians.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
          >
            <FaSave aria-hidden="true" />
            <span>{loading ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default PatientProfile;
