import React from 'react';

export function BrandLogo({ compact = false, horizontal = false, large = false }) {
  const imgHeight = horizontal ? 26 : large ? 78 : compact ? 28 : 46;
  const titleSize = horizontal ? 13 : large ? 21 : compact ? 11 : 17;
  const subSize = horizontal ? 8.5 : large ? 11.5 : compact ? 7.5 : 10;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: horizontal ? 'row' : 'column',
        alignItems: 'center',
        gap: horizontal ? 10 : large ? 8 : compact ? 3 : 5,
      }}
    >
      <img
        src="/images/brand-logo.png"
        alt="American Dream Services logo"
        style={{
          height: imgHeight,
          width: 'auto',
          objectFit: 'contain',
          display: 'block',
        }}
      />
      <div style={{ textAlign: horizontal ? 'left' : 'center', lineHeight: 1.05 }}>
        <div
          style={{
            fontSize: titleSize,
            fontWeight: 800,
            letterSpacing: compact ? '0.04em' : '0.05em',
            color: 'var(--text-primary)',
          }}
        >
          AMERICAN DREAM
        </div>
        <div
          style={{
            fontSize: subSize,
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
