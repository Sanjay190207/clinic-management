import React from 'react';

const LoadingState = ({ message = 'Loading...' }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4rem 1.5rem',
        gap: '1rem',
      }}
    >
      <div className="spinner" />
      <p style={{ color: '#64748b', fontSize: '0.9375rem', fontWeight: '500' }}>{message}</p>
    </div>
  );
};

export default LoadingState;
