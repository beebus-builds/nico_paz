'use client';

import { useState } from 'react';
import { BellRing, CheckCircle2, Loader2 } from 'lucide-react';

export default function RestockAlertForm({ productId, lang, t }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | done | duplicate | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/restock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, email, lang }),
      });
      if (res.status === 409) {
        setStatus('error');
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      setStatus(data.duplicate ? 'duplicate' : 'done');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'done' || status === 'duplicate') {
    return (
      <p className="mt-4 inline-flex items-center gap-2 border-2 border-black bg-green-50 px-4 py-3 text-sm font-bold text-green-800">
        <CheckCircle2 size={17} aria-hidden="true" />
        {status === 'done' ? t.restockSuccess : t.restockDuplicate}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 border-2 border-dashed border-black/40 bg-celeste-light/20 p-4">
      <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-celeste-deep mb-1">
        <BellRing size={15} aria-hidden="true" /> {t.restockTitle}
      </p>
      <p className="text-xs text-gray-600 mb-3">{t.restockText}</p>
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input-field"
          placeholder={t.restockPlaceholder}
          aria-label={t.restockPlaceholder}
          required
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="shrink-0 border-2 border-black bg-white px-4 text-xs font-black uppercase tracking-wider hover:bg-celeste transition-colors disabled:opacity-60 inline-flex items-center gap-2"
        >
          {status === 'sending' && <Loader2 size={14} className="animate-spin" />}
          {status === 'sending' ? t.restockSending : t.restockButton}
        </button>
      </div>
      {status === 'error' && <p className="mt-2 text-xs font-semibold text-red-600">{t.restockFailed}</p>}
    </form>
  );
}