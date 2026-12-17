'use client';

import { useState } from 'react';
import { Package, Save, Plus } from 'lucide-react';

const EMPTY = { nameEn: '', nameEs: '', storyEn: '', storyEs: '', image: '', discountPercent: 10, active: true, itemIds: [] };

export default function BundleForm({ t, products, onSubmit, initial = null }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          nameEn: initial.name?.en || '',
          nameEs: initial.name?.es || '',
          storyEn: initial.story?.en || '',
          storyEs: initial.story?.es || '',
          image: initial.image || '',
          discountPercent: initial.discountPercent ?? 10,
          active: initial.active !== false,
          itemIds: Array.isArray(initial.itemIds) ? initial.itemIds : [],
        }
      : EMPTY
  );
  const [message, setMessage] = useState('');
  const isEdit = Boolean(initial?.id);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const toggleItem = (id) => {
    setForm((prev) => ({
      ...prev,
      itemIds: prev.itemIds.includes(id) ? prev.itemIds.filter((x) => x !== id) : [...prev.itemIds, id],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (form.itemIds.length < 2) {
      setMessage(t.failed);
      return;
    }
    try {
      const res = await fetch(isEdit ? `/api/bundles/${initial.id}` : '/api/bundles', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: { en: form.nameEn, es: form.nameEs },
          story: { en: form.storyEn, es: form.storyEs },
          image: form.image,
          discountPercent: Number(form.discountPercent) || 0,
          itemIds: form.itemIds,
          active: form.active,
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
          <Package size={26} className="text-celeste-dark" /> {isEdit ? t.editing : t.heading}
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
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.nameEn}</label>
            <input name="nameEn" value={form.nameEn} onChange={handleChange} className="input-field" placeholder="e.g. The Mate Ritual" required />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.nameEs}</label>
            <input name="nameEs" value={form.nameEs} onChange={handleChange} className="input-field" placeholder="ej. El Ritual del Mate" required />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.storyEn}</label>
          <textarea name="storyEn" value={form.storyEn} onChange={handleChange} className="input-field h-20" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.storyEs}</label>
          <textarea name="storyEs" value={form.storyEs} onChange={handleChange} className="input-field h-20" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.imageLabel}</label>
            <input name="image" value={form.image} onChange={handleChange} className="input-field" placeholder="/images/... or https://..." />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.discountLabel}</label>
            <input name="discountPercent" type="number" min="0" max="90" value={form.discountPercent} onChange={handleChange} className="input-field" />
          </div>
        </div>

        <div>
          <p className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{t.itemsLabel} ({form.itemIds.length})</p>
          <div className="max-h-48 overflow-y-auto border-2 border-black/20 p-3 space-y-2">
            {products.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.itemIds.includes(p.id)}
                  onChange={() => toggleItem(p.id)}
                  className="rounded-none border-black/30 text-black focus:ring-black"
                />
                <span className="flex-1">{p.title}</span>
                <span className="text-xs text-gray-400">${Number(p.price).toFixed(2)}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input name="active" type="checkbox" checked={form.active} onChange={handleChange} className="rounded-none border-black/30 text-black focus:ring-black" />
          <label className="text-sm font-medium">{t.activeLabel}</label>
        </div>

        <button type="submit" className="w-auto btn-primary inline-flex items-center gap-2">
          {isEdit ? <Save size={17} /> : <Plus size={18} />}
          {isEdit ? t.save : t.create}
        </button>
      </form>
    </div>
  );
}