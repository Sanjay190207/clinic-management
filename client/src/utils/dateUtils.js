/**
 * Returns today's date in local YYYY-MM-DD format (avoids UTC midnight shifts).
 */
export const getLocalTodayDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Formats YYYY-MM-DD into a patient-friendly readable date string.
 */
export const formatReadableDate = (dateStr) => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '-';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Formats 24-hour HH:mm into clear 12-hour AM/PM time for patient readability.
 */
export const formatTime12h = (timeStr) => {
  if (!timeStr || !timeStr.includes(':')) return timeStr || '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${mStr} ${suffix}`;
};

/**
 * Checks if an upcoming appointment is eligible for patient cancellation (>= cutoffHours away).
 */
export const isCancellationEligible = (dateStr, startTime, cutoffHours = 2) => {
  if (!dateStr || !startTime) return { eligible: false, hoursRemaining: 0 };
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = startTime.split(':').map(Number);
  const apptTime = new Date(y, m - 1, d, hh, mm, 0, 0);
  const diffHours = (apptTime.getTime() - Date.now()) / (1000 * 60 * 60);
  return {
    eligible: diffHours >= cutoffHours,
    hoursRemaining: Math.max(0, diffHours),
  };
};
