import React from 'react';

export function BottomNav({ items = [], activeId, onChange }) {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {items.slice(0, 4).map((item) => {
        const Icon = item.icon;
        const active = activeId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-nav-item ${active ? 'active' : ''}`}
            onClick={() => onChange(item.id)}
          >
            <Icon size={21} strokeWidth={active ? 2.4 : 1.9} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
