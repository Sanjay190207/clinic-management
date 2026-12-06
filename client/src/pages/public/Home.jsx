import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import LoadingState from '../../components/common/LoadingState';
import PatientDemoVideo from '../../components/public/PatientDemoVideo';
import {
  FaUserMd,
  FaCalendarCheck,
  FaHospital,
  FaClock,
  FaShieldAlt,
  FaCheckCircle,
  FaArrowRight,
  FaStethoscope,
  FaHeartbeat,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPlayCircle,
} from 'react-icons/fa';

const DEFAULT_DOCTOR_IMG =
  'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80';

const Home = () => {
  const [featuredDoctors, setFeaturedDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docRes, deptRes] = await Promise.all([
          api.get('/doctors'),
          api.get('/departments'),
        ]);
        if (docRes.data.success) {
          setFeaturedDoctors(docRes.data.doctors.slice(0, 4));
        }
        if (deptRes.data.success) {
          setDepartments(deptRes.data.departments.slice(0, 6));
        }
      } catch {
        // Silently degrade if offline
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Hero Section */}
      <section
        style={{
          backgroundColor: '#f0fdfa',
          padding: '4.5rem 0',
          borderBottom: '1px solid #ccfbf1',
        }}
      >
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            alignItems: 'center',
            gap: '3rem',
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: '#ccfbf1',
                color: '#0f766e',
                padding: '0.375rem 0.875rem',
                borderRadius: '9999px',
                fontSize: '0.8125rem',
                fontWeight: '700',
                marginBottom: '1.125rem',
              }}
            >
              <FaShieldAlt aria-hidden="true" />
              <span>Trusted Outpatient Clinic &amp; Scheduling</span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.1rem, 3.8vw, 3rem)',
                fontWeight: '700',
                lineHeight: 1.15,
                color: '#0f172a',
                marginBottom: '1.125rem',
              }}
            >
              Quality Care, <br />
              <span style={{ color: '#0d9488' }}>Booked in Minutes</span>
            </h1>

            <p
              style={{
                fontSize: '1.0625rem',
                lineHeight: 1.7,
                color: '#475569',
                marginBottom: '1.75rem',
                maxWidth: '540px',
              }}
            >
              Browse verified CarePulse physicians by specialty, check real-time open consultation slots, confirm your visit with an instant reference number, and manage appointments online.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
              <Link to="/doctors" className="btn btn-primary btn-lg">
                <FaCalendarCheck aria-hidden="true" />
                <span>Find a Doctor &amp; Book</span>
              </Link>
              <a href="#patient-demo" className="btn btn-secondary btn-lg">
                <FaPlayCircle color="#0d9488" aria-hidden="true" />
                <span>Watch Patient Guide</span>
              </a>
            </div>

            {/* Key Clinic Highlights */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '2rem',
                marginTop: '2.5rem',
                borderTop: '1px solid #cbd5e1',
                paddingTop: '1.25rem',
              }}
            >
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#0f766e' }} className="tabular-nums">
                  {departments.length || 6}+
                </div>
                <div style={{ fontSize: '0.8125rem', color: '#475569' }}>Medical Specialties</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#0f766e' }}>Real-Time</div>
                <div style={{ fontSize: '0.8125rem', color: '#475569' }}>Live Slot Availability</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#0f766e' }}>Conflict-Free</div>
                <div style={{ fontSize: '0.8125rem', color: '#475569' }}>Instant Confirmation</div>
              </div>
            </div>
          </div>

          {/* Patient Checklist Summary Card */}
          <div>
            <div
              className="card"
              style={{
                padding: '2rem',
                boxShadow: 'var(--shadow-lg)',
                borderColor: '#ccfbf1',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '12px',
                    backgroundColor: '#f0fdfa',
                    border: '1px solid #ccfbf1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0d9488',
                  }}
                  aria-hidden="true"
                >
                  <FaStethoscope size={24} />
                </div>
                <div>
                  <h2 style={{ fontSize: '1.1875rem', fontWeight: '700' }}>Simple Patient Experience</h2>
                  <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Designed for every age group</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', marginBottom: '1.5rem' }}>
                {[
                  'Compare doctors by specialty, experience, and upfront fee',
                  'Pick an open morning or afternoon slot with zero guesswork',
                  'Get an instant APT booking reference code for check-in',
                  'Review doctor consultation notes or cancel up to 2 hours prior',
                ].map((line, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', fontSize: '0.9375rem', color: '#334155' }}>
                    <FaCheckCircle color="#0d9488" style={{ marginTop: '3px', flexShrink: 0 }} aria-hidden="true" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  backgroundColor: '#f8fafc',
                  padding: '1rem',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f172a', fontWeight: '600', fontSize: '0.875rem' }}>
                  <FaClock color="#0d9488" aria-hidden="true" />
                  <span>Ready to schedule a visit?</span>
                </div>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Create Patient Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Silent Patient Demonstration Video Section */}
      <PatientDemoVideo />

      {/* How It Works Section */}
      <section style={{ padding: '4.5rem 0', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '620px', margin: '0 auto 3rem' }}>
            <h2 style={{ fontSize: 'clamp(1.625rem, 2.5vw, 2rem)', marginBottom: '0.625rem', color: '#0f172a' }}>
              Four Simple Steps to Book
            </h2>
            <p style={{ color: '#64748b', fontSize: '1rem' }}>
              From choosing a department to checking in at the clinic, every step is transparent.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {[
              {
                step: '01',
                title: 'Choose Department',
                desc: 'Select from Cardiology, General Medicine, Pediatrics, Dermatology, Orthopedics, or Neurology.',
                icon: <FaHospital size={22} color="#0d9488" />,
              },
              {
                step: '02',
                title: 'Select Physician',
                desc: 'Review doctor qualifications, clinical background, weekly schedule, and consultation fee.',
                icon: <FaUserMd size={22} color="#0d9488" />,
              },
              {
                step: '03',
                title: 'Pick Date & Slot',
                desc: 'Choose a date and select any available morning or afternoon consultation slot.',
                icon: <FaClock size={22} color="#0d9488" />,
              },
              {
                step: '04',
                title: 'Confirmed Reference',
                desc: 'Receive your unique APT booking code and manage upcoming visits in your portal.',
                icon: <FaCalendarCheck size={22} color="#0d9488" />,
              },
            ].map((item) => (
              <div key={item.step} className="card" style={{ position: 'relative' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    color: '#0f766e',
                    backgroundColor: '#f0fdfa',
                    border: '1px solid #ccfbf1',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    position: 'absolute',
                    top: '1.25rem',
                    right: '1.25rem',
                  }}
                >
                  Step {item.step}
                </div>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '10px',
                    backgroundColor: '#f0fdfa',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                  }}
                  aria-hidden="true"
                >
                  {item.icon}
                </div>
                <h3 style={{ fontSize: '1.0625rem', marginBottom: '0.4rem' }}>{item.title}</h3>
                <p style={{ fontSize: '0.875rem', color: '#475569', lineHeight: '1.6' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Doctors Section */}
      <section style={{ padding: '4.5rem 0', backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              marginBottom: '2.5rem',
              gap: '1rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: 'clamp(1.625rem, 2.5vw, 2rem)', marginBottom: '0.4rem' }}>
                Featured Medical Specialists
              </h2>
              <p style={{ color: '#64748b' }}>
                Meet our verified CarePulse doctors available for outpatient consultations.
              </p>
            </div>
            <Link to="/doctors" className="btn btn-outline">
              <span>View All Doctors</span>
              <FaArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <LoadingState message="Loading featured specialists..." />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(265px, 1fr))',
                gap: '1.5rem',
              }}
            >
              {featuredDoctors.map((doc) => (
                <div key={doc._id} className="card card-interactive" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div
                    style={{
                      height: '185px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      marginBottom: '1.125rem',
                      backgroundColor: '#e2e8f0',
                    }}
                  >
                    <img
                      src={doc.profileImage || DEFAULT_DOCTOR_IMG}
                      alt={doc.userId?.name || 'Physician'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: '0.725rem',
                      fontWeight: '700',
                      color: '#0f766e',
                      textTransform: 'uppercase',
                      marginBottom: '0.2rem',
                    }}
                  >
                    {doc.departmentId?.name}
                  </div>
                  <h3 style={{ fontSize: '1.125rem', marginBottom: '0.25rem' }}>{doc.userId?.name}</h3>
                  <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: '0.625rem' }}>
                    {doc.qualification} &bull; {doc.experience} yrs exp
                  </p>
                  <p
                    style={{
                      fontSize: '0.875rem',
                      color: '#475569',
                      lineHeight: '1.55',
                      marginBottom: '1.125rem',
                      flex: 1,
                    }}
                  >
                    {doc.description.length > 105 ? `${doc.description.slice(0, 105)}...` : doc.description}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid #f1f5f9',
                      paddingTop: '0.875rem',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Fee</span>
                      <span style={{ fontSize: '1.125rem', fontWeight: '700', color: '#0f172a' }} className="tabular-nums">
                        ${doc.consultationFee}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link to={`/doctors/${doc._id}`} className="btn btn-secondary btn-sm">
                        Profile
                      </Link>
                      <Link to={`/patient/book/${doc._id}`} className="btn btn-primary btn-sm">
                        Book Slot
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Specialties & About Section */}
      <section style={{ padding: '4.5rem 0', backgroundColor: '#f8fafc' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
              gap: '3rem',
              alignItems: 'center',
            }}
          >
            <div>
              <div
                style={{
                  color: '#0f766e',
                  fontWeight: '700',
                  fontSize: '0.8125rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: '0.4rem',
                }}
              >
                About CarePulse Clinic
              </div>
              <h2 style={{ fontSize: 'clamp(1.625rem, 2.5vw, 2.125rem)', marginBottom: '1rem', color: '#0f172a' }}>
                Committed to Accessible &amp; Organized Healthcare
              </h2>
              <p style={{ fontSize: '1rem', color: '#475569', lineHeight: '1.7', marginBottom: '1.25rem' }}>
                CarePulse combines attentive outpatient medicine with straightforward scheduling so patients spend less time coordinating and more time focused on recovery and preventive care.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', marginBottom: '1.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', color: '#334155' }}>
                  <FaCheckCircle color="#0d9488" aria-hidden="true" />
                  <span>Evidence-based outpatient care plans</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', color: '#334155' }}>
                  <FaCheckCircle color="#0d9488" aria-hidden="true" />
                  <span>Strict patient data privacy and role-based security</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', color: '#334155' }}>
                  <FaCheckCircle color="#0d9488" aria-hidden="true" />
                  <span>Transparent consultation history and doctor notes</span>
                </div>
              </div>
              <Link to="/about" className="btn btn-primary">
                <span>Learn More About Us</span>
                <FaArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            {/* Interactive Specialty Cards */}
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: '#0f172a' }}>
                Explore Our Specialties
              </h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
                  gap: '1rem',
                }}
              >
                {departments.map((dept) => (
                  <Link
                    key={dept._id}
                    to={`/doctors?department=${dept._id}`}
                    className="card card-interactive"
                    style={{
                      padding: '1.125rem',
                      display: 'block',
                      textDecoration: 'none',
                    }}
                  >
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        backgroundColor: '#f0fdfa',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#0d9488',
                        marginBottom: '0.65rem',
                      }}
                      aria-hidden="true"
                    >
                      <FaHeartbeat size={17} />
                    </div>
                    <h4 style={{ fontSize: '0.95rem', marginBottom: '0.25rem', color: '#0f172a' }}>{dept.name}</h4>
                    <p style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                      {dept.doctorCount ?? 0} Specialist{(dept.doctorCount ?? 0) === 1 ? '' : 's'} &rarr;
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        style={{
          padding: '4rem 0',
          backgroundColor: '#f0fdfa',
          borderTop: '1px solid #ccfbf1',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2rem',
              alignItems: 'center',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.75rem', marginBottom: '0.65rem', color: '#0f766e' }}>
                Visit or Contact CarePulse
              </h2>
              <p style={{ color: '#475569', marginBottom: '1.25rem', fontSize: '0.9375rem' }}>
                Located in the central healthcare district with wheelchair access and convenient parking.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', color: '#1e293b' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <FaMapMarkerAlt color="#0d9488" aria-hidden="true" />
                  <span>452 Wellness Blvd, Health District, Suite 100</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <FaPhoneAlt color="#0d9488" aria-hidden="true" />
                  <span>+1 (800) 555-CARE / +1-555-0100</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <FaEnvelope color="#0d9488" aria-hidden="true" />
                  <span>reception@carepulse.com</span>
                </div>
              </div>
            </div>

            <div className="card" style={{ border: '1px solid #99f6e4' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Need Help Scheduling?</h3>
              <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '1.25rem', lineHeight: '1.6' }}>
                Our reception desk is available Monday through Friday from 08:00 AM to 06:00 PM, or you can register online anytime to book directly.
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/register" className="btn btn-primary" style={{ flex: 1 }}>
                  Create Patient Account
                </Link>
                <Link to="/login" className="btn btn-secondary" style={{ flex: 1 }}>
                  Patient Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
