import React from 'react';
import PageHeader from '../../components/common/PageHeader';
import DoctorBrowser from '../../components/doctors/DoctorBrowser';

const PatientDoctors = () => {
  return (
    <div>
      <PageHeader
        eyebrow="Step 1 of Booking"
        title="Find Your Specialist"
        subtitle="Filter physicians by medical department, inspect consultation fees, and select a convenient appointment slot."
      />
      <DoctorBrowser portalMode />
    </div>
  );
};

export default PatientDoctors;
