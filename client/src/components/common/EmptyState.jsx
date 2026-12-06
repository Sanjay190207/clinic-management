import React from 'react';

const EmptyState = ({ icon, title, description, action }) => {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '3.25rem 1.5rem' }}>
      {icon && (
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '14px',
            backgroundColor: '#f1f5f9',
            color: '#64748b',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
          }}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <h3 style={{ fontSize: '1.1875rem', color: '#0f172a', marginBottom: '0.5rem' }}>{title}</h3>
      {description && (
        <p style={{ color: '#64748b', fontSize: '0.9375rem', maxWidth: '460px', margin: '0 auto 1.5rem' }}>
          {description}
        </p>
      )}
      {action && (
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
