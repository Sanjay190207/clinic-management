import React from 'react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import DoctorBrowser from '../../components/doctors/DoctorBrowser';

const Doctors = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <div className="public-banner">
        <div className="container">
          <h1>Browse Clinic Physicians</h1>
          <p>
            Search by doctor or filter by clinical specialty, review consultation fees, and book your verified time slot online.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '2.75rem 1.5rem 3.5rem', flex: 1 }}>
        <DoctorBrowser portalMode={false} />
      </div>

      <Footer />
    </div>
  );
};

export default Doctors;
