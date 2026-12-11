'use client';

import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';

export default function ContactForm({ t, lang }) {
  const [form, setForm] = useState({ name: '', email: '', subject: t.subjects[0], message: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, lang }),
      });
      if (!res.ok) throw new Error('send failed');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="border-2 border-black bg-celeste-light/25 shadow-[8px_8px_0_#75aadb] p-8 text-center">
        <CheckCircle2 size={44} className="mx-auto mb-4 text-celeste-dark" />
        <h3 className="font-display text-3xl tracking-wide mb-2">{t.sentTitle}</h3>
        <p className="text-gray-600 text-sm">{t.sentText}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border-2 border-black bg-white p-6 sm:p-8 shadow-[8px_8px_0_#75aadb]">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1" htmlFor="cf-name">{t.name}</label>
          <input id="cf-name" name="name" value={form.name} onChange={handleChange} required className="input-field" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1" htmlFor="cf-email">{t.email}</label>
          <input id="cf-email" name="email" type="email" value={form.email} onChange={handleChange} required className="input-field" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1" htmlFor="cf-subject">{t.subject}</label>
        <select id="cf-subject" name="subject" value={form.subject} onChange={handleChange} className="input-field">
          {t.subjects.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1" htmlFor="cf-message">{t.message}</label>
        <textarea id="cf-message" name="message" value={form.message} onChange={handleChange} required rows={6} className="input-field" />
      </div>
      {status === 'error' && (
        <p className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 px-4 py-3">{t.failed}</p>
      )}
      <button type="submit" disabled={status === 'sending'} className="btn-primary inline-flex items-center gap-2 disabled:opacity-60">
        <Send size={17} /> {status === 'sending' ? t.sending : t.send}
      </button>
    </form>
  );
}
