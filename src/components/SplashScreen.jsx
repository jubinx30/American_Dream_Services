import React, { useEffect, useState } from 'react';
import { BrandLogo } from './BrandLogo';

export function SplashScreen({ onFinish }) {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadingOut(true), 1200);
    const doneTimer = setTimeout(() => onFinish(), 1550);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      onClick={onFinish}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onFinish()}
      aria-label="American Dream Services splash screen"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 70,
        background: 'var(--bg-card)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
        gap: 16,
        cursor: 'pointer',
        opacity: fadingOut ? 0 : 1,
        transition: 'opacity 0.35s ease',
      }}
    >
      <div className="check-pop">
        <BrandLogo />
      </div>

      <p
        style={{
          fontSize: 'var(--text-sm)',
          color: 'var(--text-secondary)',
          textAlign: 'center',
          fontWeight: 500,
          maxWidth: 240,
        }}
      >
        Concrete &amp; Construction Experts in the Quad Cities
      </p>

      <div
        style={{
          width: 120,
          height: 4,
          borderRadius: 999,
          background: 'var(--bg-subtle)',
          overflow: 'hidden',
          marginTop: 8,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            background: 'var(--orange-500)',
            transformOrigin: 'left',
            animation: 'splashProgress 1.2s ease-out forwards',
          }}
        />
      </div>
    </div>
  );
}
