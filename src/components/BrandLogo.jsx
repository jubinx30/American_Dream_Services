import React from 'react';

export function BrandLogo({ compact = false, horizontal = false }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: horizontal ? 'row' : 'column',
        alignItems: 'center',
        gap: horizontal ? 10 : compact ? 2 : 4,
      }}
    >
      <svg
        width={compact ? 40 : 76}
        height={compact ? 21 : 38}
        viewBox="0 0 80 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M6 34L29 8L43 22L36 22L29 15L14 34H6Z"
          fill="var(--text-primary)"
        />
        <path
          d="M27 34L48 11L66 34H56L48 23L38 34H27Z"
          fill="var(--orange-500)"
        />
        <path
          d="M52 17L57 12L74 34H66L52 17Z"
          fill="var(--text-primary)"
        />
      </svg>
      <div style={{ textAlign: horizontal ? 'left' : 'center', lineHeight: 1.05 }}>
        <div
          style={{
            fontSize: horizontal ? 13 : compact ? 11 : 17,
            fontWeight: 800,
            letterSpacing: compact ? '0.04em' : '0.05em',
            color: 'var(--text-primary)',
          }}
        >
          AMERICAN DREAM
        </div>
        <div
          style={{
            fontSize: horizontal ? 8.5 : compact ? 7.5 : 10,
            fontWeight: 700,
            letterSpacing: '0.26em',
            color: 'var(--text-secondary)',
            marginTop: 2,
          }}
        >
          SERVICES
        </div>
      </div>
    </div>
  );
}
