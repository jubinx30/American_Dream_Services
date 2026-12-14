import React from 'react';

export function Card({
  children,
  onClick,
  padding = 16,
  radius = 'var(--radius-card)',
  subtle = false,
  style,
  ...rest
}) {
  const baseStyle = {
    width: '100%',
    background: subtle ? 'var(--bg-subtle)' : 'var(--bg-card)',
    border: '1px solid var(--border-light)',
    borderRadius: radius,
    padding,
    boxShadow: subtle ? 'none' : 'var(--shadow-card)',
    textAlign: 'left',
    color: 'var(--text-primary)',
    transition: 'transform 0.12s ease, background-color 0.2s ease, border-color 0.2s ease',
    ...style,
  };

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={{
          ...baseStyle,
          minHeight: 48,
          cursor: 'pointer',
          fontFamily: 'var(--font-sans)',
        }}
        {...rest}
      >
        {children}
      </button>
    );
  }

  return (
    <div style={baseStyle} {...rest}>
      {children}
    </div>
  );
}
