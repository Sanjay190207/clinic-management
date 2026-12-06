import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaPlay,
  FaPause,
  FaRedo,
  FaVolumeMute,
  FaVideo,
  FaCalendarCheck,
  FaCheckCircle,
} from 'react-icons/fa';

const DEMO_STEPS = [
  { id: 1, time: 0.0, label: 'Open CarePulse Website', desc: 'Visit home page & explore specialties' },
  { id: 2, time: 3.4, label: 'Register or Sign In', desc: 'Create a free patient account' },
  { id: 3, time: 6.8, label: 'Browse Doctors', desc: 'Filter specialists by department' },
  { id: 4, time: 10.2, label: 'Select a Doctor', desc: 'View credentials, fee & weekly hours' },
  { id: 5, time: 13.6, label: 'Choose a Date', desc: 'Pick an upcoming clinic date' },
  { id: 6, time: 17.0, label: 'View & Pick Time Slot', desc: 'Select an open morning or afternoon slot' },
  { id: 7, time: 20.4, label: 'Book Appointment', desc: 'Review summary & confirm visit' },
  { id: 8, time: 23.8, label: 'Confirmation & Reference', desc: 'Get unique APT booking reference code' },
  { id: 9, time: 27.2, label: 'Upcoming & History', desc: 'Check active visits & past doctor notes' },
  { id: 10, time: 30.6, label: 'Cancellation & Profile', desc: 'Cancel eligible bookings or update profile' },
];

const PatientDemoVideo = () => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [videoMissing, setVideoMissing] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(34.4);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid || videoMissing) return;

    if (vid.paused || vid.ended) {
      if (vid.ended) {
        vid.currentTime = 0;
      }
      vid.muted = true; // Guarantee silent playback
      vid.play().then(() => {
        setIsPlaying(true);
        setHasStarted(true);
        setHasEnded(false);
      }).catch(() => { });
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    const vid = videoRef.current;
    if (!vid || videoMissing) return;
    vid.currentTime = 0;
    vid.muted = true;
    vid.play().then(() => {
      setIsPlaying(true);
      setHasStarted(true);
      setHasEnded(false);
    }).catch(() => { });
  };

  const jumpToStep = (timeSec) => {
    const vid = videoRef.current;
    if (!vid || videoMissing) return;
    vid.currentTime = Math.min(timeSec, duration || timeSec);
    vid.muted = true;
    vid.play().then(() => {
      setIsPlaying(true);
      setHasStarted(true);
      setHasEnded(false);
    }).catch(() => { });
  };

  const activeStepIndex = DEMO_STEPS.reduce((acc, step, idx) => {
    return currentTime >= step.time ? idx : acc;
  }, 0);

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      id="patient-demo"
      style={{
        padding: '4.5rem 0',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
      }}
      aria-labelledby="demo-section-title"
    >
      <div className="container">
        <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 2.5rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#f0fdfa',
              color: '#0f766e',
              border: '1px solid #ccfbf1',
              padding: '0.35rem 0.9rem',
              borderRadius: '9999px',
              fontSize: '0.8125rem',
              fontWeight: '700',
              marginBottom: '0.875rem',
            }}
          >
            <span>Guided Walkthrough Video</span>
          </div>
          <h2 id="demo-section-title" style={{ fontSize: 'clamp(1.625rem, 2.8vw, 2.125rem)', color: '#0f172a', marginBottom: '0.625rem' }}>
            How to Book Your Appointment
          </h2>
          <p style={{ color: '#475569', fontSize: '1rem', lineHeight: '1.6' }}>
            Watch a quick visual tour showing how patients sign in, browse specialists, pick an available date and time slot, confirm their booking reference, and manage visits.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.65fr) minmax(280px, 1fr)',
            gap: '1.75rem',
            alignItems: 'start',
          }}
          className="demo-grid"
        >
          {/* Responsive Silent Video Container */}
          <div
            className="card"
            style={{
              padding: '1rem',
              backgroundColor: '#0f172a',
              borderColor: '#1e293b',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 9',
                borderRadius: '10px',
                overflow: 'hidden',
                backgroundColor: '#0f172a',
              }}
            >
              {!videoMissing ? (
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  preload="metadata"
                  poster="/media/carepulse-patient-demo-poster.png"
                  aria-label="Silent demonstration video: How to book an appointment on CarePulse"
                  style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', backgroundColor: '#0f172a' }}
                  onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
                  onLoadedMetadata={(e) => setDuration(e.target.duration || 34.4)}
                  onEnded={() => {
                    setIsPlaying(false);
                    setHasEnded(true);
                  }}
                  onError={() => setVideoMissing(true)}
                >
                  <source src="/media/carepulse-patient-demo.mp4" type="video/mp4" />
                  <source src="/media/carepulse-patient-demo.webm" type="video/webm" />
                </video>
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2rem',
                    textAlign: 'center',
                    color: '#e2e8f0',
                  }}
                >
                  <FaVideo size={36} color="#2dd4bf" style={{ marginBottom: '0.75rem' }} />
                  <h3 style={{ color: '#ffffff', fontSize: '1.125rem', marginBottom: '0.5rem' }}>
                    Walkthrough Video File Not Found
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: '#94a3b8', maxWidth: '420px' }}>
                    Place <code>carepulse-patient-demo.mp4</code> in <code>client/public/media/</code> or follow the 10 step cards alongside this player.
                  </p>
                </div>
              )}

              {/* Click-to-start Poster Overlay before first playback or on completion */}
              {!videoMissing && (!hasStarted || hasEnded) && (
                <div
                  onClick={togglePlay}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      togglePlay();
                    }
                  }}
                  aria-label={hasEnded ? 'Replay walkthrough video' : 'Play walkthrough video'}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(15, 23, 42, 0.78) 0%, rgba(15, 23, 42, 0.25) 60%, rgba(15, 23, 42, 0.2) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: '1.5rem',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '50%',
                      backgroundColor: '#0d9488',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 10px 25px rgba(13, 148, 136, 0.45)',
                      marginBottom: '0.875rem',
                    }}
                  >
                    {hasEnded ? <FaRedo size={24} /> : <FaPlay size={24} style={{ marginLeft: '3px' }} />}
                  </div>
                  <div style={{ color: '#ffffff', fontWeight: '700', fontSize: '1.125rem' }}>
                    {hasEnded ? 'Replay Patient Walkthrough' : 'Watch: How to Book Your Appointment'}
                  </div>
                  <div style={{ color: '#ccfbf1', fontSize: '0.8125rem', marginTop: '0.25rem' }}>
                    Screen walkthrough &bull; Captioned steps &bull; {Math.round(duration)}s
                  </div>
                </div>
              )}
            </div>

            {/* Custom Clean Video Controls (Silent Only) */}
            <div style={{ paddingTop: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {/* Progress Bar */}
              <div
                style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: '#334155',
                  borderRadius: '9999px',
                  overflow: 'hidden',
                }}
                aria-hidden="true"
              >
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: '100%',
                    backgroundColor: '#14b8a6',
                    transition: 'width 0.15s linear',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={togglePlay}
                    disabled={videoMissing}
                    className="btn btn-primary btn-sm"
                    aria-label={isPlaying ? 'Pause walkthrough' : 'Play walkthrough'}
                  >
                    {isPlaying ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    disabled={videoMissing}
                    className="btn btn-secondary btn-sm"
                    aria-label="Replay walkthrough from beginning"
                  >
                    <FaRedo aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.8125rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#5eead4', fontWeight: '600' }}>
                    <FaVolumeMute aria-hidden="true" />
                    <span>Silent Video</span>
                  </span>
                  <span className="tabular-nums">
                    {Math.floor(currentTime)}s / {Math.round(duration)}s
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 10-Step Guide synced with Video */}
          <div className="card" style={{ padding: '1.15rem' }}>
            <h3 style={{ fontSize: '1.0625rem', color: '#0f172a', marginBottom: '0.25rem' }}>
              Walkthrough Chapters (10 Steps)
            </h3>
            <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: '0.75rem' }}>
              Click any step to jump to that part of the demonstration:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '340px', overflowY: 'auto', paddingRight: '4px' }}>
              {DEMO_STEPS.map((step, idx) => {
                const isActive = hasStarted && activeStepIndex === idx;
                const isDone = hasStarted && activeStepIndex > idx;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => jumpToStep(step.time)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      textAlign: 'left',
                      padding: '0.5rem 0.65rem',
                      borderRadius: '8px',
                      border: '1px solid',
                      borderColor: isActive ? '#0d9488' : '#e2e8f0',
                      backgroundColor: isActive ? '#f0fdfa' : '#ffffff',
                      cursor: 'pointer',
                      transition: 'var(--transition)',
                    }}
                  >
                    <div
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        backgroundColor: isActive ? '#0d9488' : isDone ? '#dcfce7' : '#f1f5f9',
                        color: isActive ? '#ffffff' : isDone ? '#15803d' : '#475569',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.72rem',
                        fontWeight: '700',
                        flexShrink: 0,
                      }}
                    >
                      {isDone ? <FaCheckCircle size={11} /> : step.id}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.84rem', fontWeight: '600', color: '#0f172a', lineHeight: 1.25 }}>
                        {step.label}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', lineHeight: 1.25 }}>
                        {step.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: '0.9rem', paddingTop: '0.85rem', borderTop: '1px solid #f1f5f9' }}>
              <Link to="/doctors" className="btn btn-primary" style={{ width: '100%' }}>
                <FaCalendarCheck aria-hidden="true" />
                <span>Try Booking Now</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 960px) {
          .demo-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};

export default PatientDemoVideo;
