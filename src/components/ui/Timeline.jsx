import React from 'react';
import { Check } from 'lucide-react';

export function Timeline({ steps = [] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const done = step.state === 'done';
        const active = step.state === 'active';

        return (
          <div key={step.label} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  background: done
                    ? 'var(--success-700)'
                    : active
                    ? 'var(--orange-500)'
                    : 'var(--bg-subtle)',
                  color: done || active ? '#FFFFFF' : 'var(--text-muted)',
                  border: active ? '2px solid var(--orange-100)' : 'none',
                  flexShrink: 0,
                }}
              >
                {done ? <Check size={13} strokeWidth={3} /> : index + 1}
              </div>
              {!isLast && (
                <div
                  style={{
                    width: 2,
                    height: 16,
                    marginTop: 4,
                    background: done ? 'var(--success-700)' : 'var(--border-light)',
                    borderRadius: 2,
                  }}
                />
              )}
            </div>
            <div style={{ paddingTop: 2 }}>
              <div
                style={{
                  fontSize: 'var(--text-sm)',
                  fontWeight: done || active ? 700 : 500,
                  color: done || active ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {step.label}
              </div>
              {step.caption && (
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 1 }}>
                  {step.caption}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
