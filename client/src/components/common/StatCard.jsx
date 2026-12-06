import React from 'react';

const toneMap = {
  teal: { bg: '#f0fdfa', color: '#0d9488' },
  sky: { bg: '#e0f2fe', color: '#0284c7' },
  green: { bg: '#dcfce7', color: '#16a34a' },
  amber: { bg: '#fef3c7', color: '#b45309' },
  red: { bg: '#fee2e2', color: '#dc2626' },
  slate: { bg: '#f1f5f9', color: '#475569' },
};

const StatCard = ({ icon, value, label, tone = 'teal' }) => {
  const palette = toneMap[tone] || toneMap.teal;

  return (
    <div className="stat-card">
      <div
        className="stat-card-icon"
        style={{ backgroundColor: palette.bg, color: palette.color }}
        aria-hidden="true"
      >
        {icon}
      </div>
      <div>
        <div className="stat-card-value">{value}</div>
        <div className="stat-card-label">{label}</div>
      </div>
    </div>
  );
};

export default StatCard;
