import React from 'react';
import { Camera } from 'lucide-react';

export function PhotoUploader({ photos = [], onAddPhoto, label = 'Add' }) {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && onAddPhoto) {
      onAddPhoto(URL.createObjectURL(file));
    }
    e.target.value = '';
  };

  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {photos.map((src, idx) => (
        <img
          key={idx}
          src={src}
          alt={`Uploaded photo ${idx + 1}`}
          style={{
            width: 96,
            height: 76,
            borderRadius: 'var(--radius-sm)',
            objectFit: 'cover',
            border: '1px solid var(--border-light)',
          }}
        />
      ))}
      <label
        style={{
          minWidth: 96,
          minHeight: 76,
          borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-subtle)',
          border: '1.5px dashed var(--border-strong)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          cursor: 'pointer',
          color: 'var(--text-secondary)',
          fontSize: 'var(--text-xs)',
          fontWeight: 600,
        }}
      >
        <Camera size={20} color="var(--text-primary)" />
        <span>{label}</span>
        <input type="file" accept="image/*" onChange={handleFileChange} hidden />
      </label>
    </div>
  );
}
