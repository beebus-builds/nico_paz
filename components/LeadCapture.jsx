'use client';

import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import SunOfMayo from './SunOfMayo';

export default function LeadCapture({ lang, t, source = 'site', variant = 'band' }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      return;
    }
    setStatus('sending');
    try {
      let ref = null;
      try { ref = localStorage.getItem('np_ref'); } catch { /* ignore */ }
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), source, lang, ...(ref ? { ref } : {}) }),
      });
      if (!res.ok) throw new Error('lead failed');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (variant === 'inline') {
    return (
      <div className="mt-6 border-2 border-black bg-celeste-light/25 p-5">
        <p className="font-display text-2xl tracking-wide leading-none mb-1">
          {t.titleA} <span className="text-celeste-dark">{t.titleB}</span>
        </p>
        <p className="text-sm text-gray-600 mb-4">{t.text}</p>
        {status === 'sent' ? (
          <p className="inline-flex items-center gap-2 font-bold text-celeste-deep"><CheckCircle2 size={18} /> {t.success}</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
            <label htmlFor={`lead-${source}`} className="sr-only">Email</label>
            <input
              id={`lead-${source}`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.placeholder}
              className="input-field flex-1"
            />
            <button type="submit" disabled={status === 'sending'} className="btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-60">
              <Send size={15} /> {t.button}
            </button>
          </form>
        )}
        {status === 'error' && <p className="mt-2 text-sm font-semibold text-red-600">{t.failed}</p>}
        <p className="mt-2 text-[11px] text-gray-400">{t.small}</p>
      </div>
    );
  }

  return (
    <div className="border-2 border-black bg-celeste-deep text-white shadow-[8px_8px_0_#f6b40e] p-8 sm:p-10 text-center relative overflow-hidden">
      <div className="albiceleste-stripes absolute inset-y-0 right-0 w-20 opacity-15" aria-hidden="true" />
      <div className="relative">
        <SunOfMayo className="h-12 w-12 mx-auto mb-4" />
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-sol mb-2">{t.kicker}</p>
        <h2 className="font-display text-4xl sm:text-5xl tracking-wide leading-[0.95] mb-3">
          {t.titleA} <span className="text-celeste-light">{t.titleB}</span>
        </h2>
        <p className="text-white/70 max-w-md mx-auto mb-6 text-sm leading-relaxed">{t.text}</p>
        {status === 'sent' ? (
          <p className="inline-flex items-center gap-2 font-bold text-sol-light text-lg"><CheckCircle2 size={20} /> {t.success}</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
            <label htmlFor={`lead-${source}`} className="sr-only">Email</label>
            <input
              id={`lead-${source}`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.placeholder}
              className="flex-1 bg-white/10 border border-white/40 px-4 py-3 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-celeste"
            />
            <button type="submit" disabled={status === 'sending'} className="bg-sol text-black px-6 py-3 font-black uppercase tracking-wider text-sm hover:bg-sol-light transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2">
              <Send size={15} /> {t.button}
            </button>
          </form>
        )}
        {status === 'error' && <p className="mt-3 text-sm font-semibold text-red-300">{t.failed}</p>}
        <p className="mt-3 text-[11px] text-white/40">{t.small}</p>
      </div>
    </div>
  );
}
