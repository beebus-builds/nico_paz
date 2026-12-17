'use client';

import { useState } from 'react';
import { Zap, Plus } from 'lucide-react';

const EMPTY = { productId: '', releaseAt: '', note: '' };

function isoToLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function DropForm({ t, products, onSubmit, initial = null }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          productId: initial.productId || '',
          releaseAt: isoToLocalInput(initial.releaseAt),
          note: initial.note || '',
        }
      : EMPTY
  );
  const [message, setMessage] = useState('');
  const isEdit = Boolean(initial?.id);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch(isEdit ? `/api/drops/${initial.id}` : '/api/drops', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: form.productId,
          releaseAt: form.releaseAt ? new Date(form.releaseAt).toISOString() : '',
          note: form.note,
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setMessage(t.success);
      if (!isEdit) setForm(EMPTY);
      onSubmit(data, isEdit);
    } catch {
      setMessage(t.failed);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 border-2 border-black bg-white shadow-[6px_6px_0_#75aadb]">
      <div className="mb-6">
        <h2 className="font-display text-3xl tracking-wide mb-2 flex items-center gap-3">
          <Zap size={26} className="text-celeste-dark" /> {isEdit ? t.editing : t.heading}
        </h2>
        <p className="text-gray-500 text-sm">{t.sub}</p>
      </div>

      {message && (
        <div className={`mb-4 p-3 border text-sm ${message === t.success ? 'bg-black text-white border-black' : 'bg-red-50 text-red-700 border-red-200'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.product}</label>
            <select name="productId" value={form.productId} onChange={handleChange} className="input-field" required>
              <option value="" disabled>{t.selectProduct}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.release}</label>
            <input name="releaseAt" type="datetime-local" value={form.releaseAt} onChange={handleChange} className="input-field" required />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.note}</label>
          <input name="note" value={form.note} onChange={handleChange} className="input-field" placeholder={t.notePh} />
        </div>
        <button type="submit" className="w-auto btn-primary inline-flex items-center gap-2">
          <Plus size={18} /> {t.create}
        </button>
      </form>
    </div>
  );
}