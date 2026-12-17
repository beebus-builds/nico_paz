'use client';

import { useState } from 'react';
import { BadgeCheck, Copy, Check } from 'lucide-react';

const EMPTY = { productId: '', serial: '', signedBy: 'Nico Paz', event: '', eventDate: '', note: '' };

export default function CertForm({ t, products, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState('');
  const [issued, setIssued] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setIssued(null);
    try {
      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      const cert = await res.json();
      setIssued(cert);
      setMessage(t.success);
      setForm(EMPTY);
      onSubmit(cert);
    } catch {
      setMessage(t.failed);
    }
  };

  const copyLink = async (cert) => {
    try {
      // Locale-neutral link — the proxy redirects /cert/* to the visitor's language.
      await navigator.clipboard.writeText(`${window.location.origin}/cert/${cert.code}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked — the link is visible below anyway.
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 border-2 border-black bg-white shadow-[6px_6px_0_#75aadb]">
      <div className="mb-6">
        <h2 className="font-display text-3xl tracking-wide mb-2 flex items-center gap-3">
          <BadgeCheck size={26} className="text-celeste-dark" /> {t.heading}
        </h2>
        <p className="text-gray-500 text-sm">{t.sub}</p>
      </div>

      {message && (
        <div
          className={`mb-4 p-3 border text-sm ${
            message === t.success ? 'bg-black text-white border-black' : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {message}
        </div>
      )}

      {issued && (
        <div className="mb-4 border-2 border-black bg-celeste-light/30 p-4 text-sm">
          <p className="font-black uppercase tracking-wider text-[11px] text-gray-500 mb-1">{t.code}</p>
          <p className="font-mono font-bold text-lg">{issued.code}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyLink(issued)}
              className="inline-flex items-center gap-1.5 border-2 border-black bg-white px-3 py-1.5 text-[11px] font-black uppercase tracking-wider hover:bg-celeste transition-colors"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t.copied : t.copyLink}
            </button>
            <a
              href={`/cert/${issued.code}`}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center border-2 border-black bg-white px-3 py-1.5 text-[11px] font-black uppercase tracking-wider hover:bg-celeste transition-colors"
            >
              {t.viewPage}
            </a>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.product}</label>
          <select name="productId" value={form.productId} onChange={handleChange} className="input-field" required>
            <option value="" disabled>{t.selectProduct}</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.serial}</label>
            <input name="serial" value={form.serial} onChange={handleChange} className="input-field font-mono" placeholder={t.serialPh} />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.signedBy}</label>
            <input name="signedBy" value={form.signedBy} onChange={handleChange} className="input-field" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.event}</label>
            <input name="event" value={form.event} onChange={handleChange} className="input-field" placeholder={t.eventPh} />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.eventDate}</label>
            <input name="eventDate" type="date" value={form.eventDate} onChange={handleChange} className="input-field" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.note}</label>
          <textarea name="note" value={form.note} onChange={handleChange} className="input-field h-20" placeholder={t.notePh} />
        </div>
        <button type="submit" className="w-auto btn-primary inline-flex items-center gap-2">
          <BadgeCheck size={18} /> {t.issue}
        </button>
      </form>
    </div>
  );
}