'use client';

import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

export default function ImageUploadInput({ labels, onUploaded }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/blob/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('upload failed');
      const data = await res.json();
      onUploaded(data.url);
    } catch {
      setError(labels.uploadFailed);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" id="image-upload-input" />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 border-2 border-black px-3 py-1.5 text-xs font-bold uppercase tracking-wider hover:bg-celeste transition-colors disabled:opacity-60"
      >
        <UploadCloud size={15} /> {busy ? labels.uploadingImage : labels.uploadImage}
      </button>
      {error && <p className="mt-2 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}
