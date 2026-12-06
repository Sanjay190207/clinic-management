import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import LoadingState from '../common/LoadingState';
import EmptyState from '../common/EmptyState';
import {
  FaSearch,
  FaUserMd,
  FaFilter,
  FaCalendarCheck,
  FaBriefcase,
  FaGraduationCap,
} from 'react-icons/fa';

const DEFAULT_DOCTOR_IMG =
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80';

const DoctorBrowser = ({ portalMode = false }) => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedDepartment = searchParams.get('department') || '';
  const searchTerm = searchParams.get('search') || '';

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const deptRes = await api.get('/departments');
        if (deptRes.data.success) {
          setDepartments(deptRes.data.departments);
        }
      } catch {
        // Non-blocking fallback
      }
    };
    fetchDepartments();
  }, []);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (selectedDepartment) params.append('department', selectedDepartment);
        if (searchTerm) params.append('search', searchTerm);

        const res = await api.get(`/doctors?${params.toString()}`);
        if (res.data.success) {
          setDoctors(res.data.doctors);
        }
      } catch {
        setError('Unable to load the physician directory right now. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [selectedDepartment, searchTerm]);

  const handleDepartmentChange = (deptId) => {
    const next = new URLSearchParams(searchParams);
    if (deptId) {
      next.set('department', deptId);
    } else {
      next.delete('department');
    }
    setSearchParams(next);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    const next = new URLSearchParams(searchParams);
    if (val) {
      next.set('search', val);
    } else {
      next.delete('search');
    }
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams({});

  return (
    <div>
      {/* Search & Filter Toolbar */}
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
            <label htmlFor="doctor-search" className="form-label">
              Search Doctor or Specialty
            </label>
            <div className="input-with-icon">
              <FaSearch className="input-icon-left" aria-hidden="true" />
              <input
                id="doctor-search"
                type="text"
                placeholder="Name, qualification, or department..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="form-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="department-filter" className="form-label">
              Filter by Department
            </label>
            <div className="input-with-icon">
              <FaFilter className="input-icon-left" aria-hidden="true" />
              <select
                id="department-filter"
                value={selectedDepartment}
                onChange={(e) => handleDepartmentChange(e.target.value)}
                className="form-select"
              >
                <option value="">All Clinical Departments</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(selectedDepartment || searchTerm) && (
            <div>
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-secondary"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>

        {/* Quick Department Chips */}
        {departments.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
            <button
              type="button"
              onClick={() => handleDepartmentChange('')}
              className={`btn btn-sm ${!selectedDepartment ? 'btn-primary' : 'btn-secondary'}`}
            >
              All ({departments.reduce((sum, d) => sum + (d.doctorCount || 0), 0)})
            </button>
            {departments.map((d) => (
              <button
                key={d._id}
                type="button"
                onClick={() => handleDepartmentChange(d._id)}
                className={`btn btn-sm ${selectedDepartment === d._id ? 'btn-primary' : 'btn-secondary'}`}
              >
                {d.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* Results Summary */}
      {!loading && (
        <div style={{ marginBottom: '1.25rem', color: '#64748b', fontSize: '0.875rem' }}>
          Showing <strong>{doctors.length}</strong> available physician{doctors.length === 1 ? '' : 's'}
        </div>
      )}

      {/* Doctor Cards Grid */}
      {loading ? (
        <LoadingState message="Loading verified physicians..." />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={<FaUserMd size={24} />}
          title="No Physicians Found"
          description="We could not find any active doctors matching your current search or department filter."
          action={
            <button type="button" onClick={clearFilters} className="btn btn-primary">
              Show All Physicians
            </button>
          }
        />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(305px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {doctors.map((doc) => {
            const profilePath = portalMode
              ? `/patient/doctors/${doc._id}`
              : `/doctors/${doc._id}`;

            return (
              <article
                key={doc._id}
                className="card card-interactive"
                style={{ display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.125rem' }}>
                  <img
                    src={doc.profileImage || DEFAULT_DOCTOR_IMG}
                    alt={doc.userId?.name || 'Clinic physician'}
                    style={{
                      width: '78px',
                      height: '78px',
                      borderRadius: '12px',
                      objectFit: 'cover',
                      border: '1px solid #e2e8f0',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <span
                      style={{
                        fontSize: '0.725rem',
                        fontWeight: '700',
                        color: '#0f766e',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        display: 'block',
                      }}
                    >
                      {doc.departmentId?.name || 'General'}
                    </span>
                    <h3 style={{ fontSize: '1.125rem', margin: '2px 0 4px', color: '#0f172a' }}>
                      {doc.userId?.name}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8125rem', color: '#64748b' }}>
                      <FaGraduationCap color="#0d9488" aria-hidden="true" />
                      <span>{doc.qualification}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8125rem', color: '#475569', fontWeight: '500', marginTop: '2px' }}>
                      <FaBriefcase color="#0d9488" aria-hidden="true" />
                      <span>{doc.experience} Years Experience</span>
                    </div>
                  </div>
                </div>

                <p
                  style={{
                    fontSize: '0.875rem',
                    color: '#475569',
                    lineHeight: '1.6',
                    marginBottom: '1.25rem',
                    flex: 1,
                  }}
                >
                  {doc.description}
                </p>

                <div
                  style={{
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>
                      Consultation Fee
                    </span>
                    <span style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a' }} className="tabular-nums">
                      ${doc.consultationFee}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to={profilePath} className="btn btn-secondary btn-sm">
                      Profile
                    </Link>
                    <Link to={`/patient/book/${doc._id}`} className="btn btn-primary btn-sm">
                      <FaCalendarCheck aria-hidden="true" />
                      <span>Book Slot</span>
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DoctorBrowser;
