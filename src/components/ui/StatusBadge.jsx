import React from 'react';

const TONE_STYLES = {
  success: {
    background: 'var(--success-100)',
    color: 'var(--success-700)',
  },
  warning: {
    background: 'var(--orange-100)',
    color: 'var(--orange-600)',
  },
  error: {
    background: 'var(--error-100)',
    color: 'var(--error-700)',
  },
  info: {
    background: 'var(--info-100)',
    color: 'var(--info-700)',
  },
  neutral: {
    background: 'var(--bg-subtle)',
    color: 'var(--text-secondary)',
  },
};

function getStatusTone(status) {
  switch (status) {
    case 'Approved':
    case 'Completed':
    case 'On Site':
    case 'Paid':
      return 'success';
    case 'In Progress':
    case 'En Route':
      return 'info';
    case 'Estimate Ready':
    case 'Pending':
      return 'warning';
    case 'Cancelled':
    case 'Overdue':
      return 'error';
    default:
      return 'neutral';
  }
}

export function StatusBadge({ children, tone, status, icon, style }) {
  const resolvedTone = tone || getStatusTone(status || children);
  const colors = TONE_STYLES[resolvedTone] || TONE_STYLES.neutral;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 10px',
        borderRadius: 'var(--radius-pill)',
        fontSize: 'var(--text-xs)',
        fontWeight: 600,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        ...colors,
        ...style,
      }}
    >
      {icon}
      {children}
    </span>
  );
}
