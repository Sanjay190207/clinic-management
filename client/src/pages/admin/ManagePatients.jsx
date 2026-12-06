import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import StatusBadge from '../../components/common/StatusBadge';
import { formatReadableDate, formatTime12h } from '../../utils/dateUtils';
import {
  FaUsers,
  FaSearch,
  FaHistory,
} from 'react-icons/fa';

const ManagePatients = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Patient detail modal
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientHistory, setPatientHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const fetchPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      params.append('page', String(page));
      params.append('limit', '15');

      const res = await api.get(`/patients?${params.toString()}`);
      if (res.data.success) {
        setPatients(res.data.patients);
        setPages(res.data.pages || 1);
        setTotal(res.data.total || 0);
      }
    } catch {
      setError('Failed to fetch patient directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [searchTerm, page]);

  const viewPatientDetails = async (patient) => {
    setSelectedPatient(patient);
    setLoadingHistory(true);
    setPatientHistory([]);
    try {
      const res = await api.get(`/patients/${patient._id}`);
      if (res.data.success) {
        setPatientHistory(res.data.appointments || []);
      }
    } catch {
      setPatientHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Registered Patients"
        title="Patient Directory"
        subtitle="Search registered clinic patients by name, email, or phone and inspect their appointment history."
      />

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* Search Input */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div style={{ maxWidth: '420px' }}>
          <label htmlFor="patient-dir-search" className="form-label">Search Patients</label>
          <div className="input-with-icon">
            <FaSearch className="input-icon-left" aria-hidden="true" />
            <input
              id="patient-dir-search"
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="form-input"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading registered patients..." />
      ) : patients.length === 0 ? (
        <EmptyState
          icon={<FaUsers size={24} />}
          title="No Patients Found"
          description="No registered patient accounts matched your search."
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Email Address</th>
                  <th>Phone Number</th>
                  <th>Total Bookings</th>
                  <th>Registered On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p._id}>
                    <td style={{ fontWeight: '700', color: '#0f172a' }}>{p.name}</td>
                    <td>{p.email}</td>
                    <td>{p.phone}</td>
                    <td>
                      <span
                        style={{
                          backgroundColor: '#f0fdfa',
                          color: '#0f766e',
                          border: '1px solid #ccfbf1',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontWeight: '700',
                          fontSize: '0.8125rem',
                        }}
                      >
                        {p.appointmentCount || 0} visit{p.appointmentCount === 1 ? '' : 's'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => viewPatientDetails(p)}
                        className="btn btn-outline btn-sm"
                      >
                        <FaHistory aria-hidden="true" />
                        <span>History</span>
                      </button>
                    </td>
                  </tr>
                ))}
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

      {/* Patient History Modal */}
      <Modal
        isOpen={Boolean(selectedPatient)}
        onClose={() => setSelectedPatient(null)}
        title={`Patient Record: ${selectedPatient?.name || ''}`}
        subtitle={selectedPatient ? `${selectedPatient.email} • ${selectedPatient.phone}` : ''}
        maxWidth="740px"
      >
        {selectedPatient && (
          <>
            {loadingHistory ? (
              <LoadingState message="Loading appointment records..." />
            ) : patientHistory.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '2rem 0', color: '#64748b' }}>
                No appointments booked yet by this patient.
              </p>
            ) : (
              <div className="table-responsive" style={{ maxHeight: '360px', overflowY: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Physician</th>
                      <th>Date &amp; Slot</th>
                      <th>Fee</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patientHistory.map((apt) => (
                      <tr key={apt._id}>
                        <td style={{ fontWeight: '700', color: '#0f172a' }}>{apt.appointmentReference}</td>
                        <td>{apt.doctorId?.userId?.name || 'Doctor'}</td>
                        <td>
                          {formatReadableDate(apt.appointmentDate)} ({formatTime12h(apt.startTime)})
                        </td>
                        <td className="tabular-nums">${apt.consultationFee}</td>
                        <td><StatusBadge status={apt.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="btn btn-primary"
              >
                Close
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default ManagePatients;
