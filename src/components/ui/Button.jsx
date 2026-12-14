import React from 'react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  onClick,
  style,
  ...rest
}) {
  const variantClass = `ui-btn-${variant}`;
  const sizeClass = size === 'xl' ? 'ui-btn-xl' : '';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`ui-btn ${variantClass} ${sizeClass}`}
      style={style}
      {...rest}
    >
      {children}
    </button>
  );
}
