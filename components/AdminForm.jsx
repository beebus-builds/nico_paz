'use client';

import { useState } from 'react';
import { Plus, Save } from 'lucide-react';
import ImageUploadInput from './ImageUploadInput';

const EMPTY = { title: '', subtitle: '', price: '', image: '', category: 'Jerseys', description: '', stock: '', featured: false, personalizable: false };

export default function AdminForm({ onSubmit, t, initial = null }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          title: initial.title || '',
          subtitle: initial.subtitle || '',
          price: initial.price ?? '',
          image: initial.image || '',
          category: initial.category || 'Jerseys',
          description: initial.description || '',
          stock: initial.stock ?? '',
          featured: initial.featured === true,
          personalizable: initial.personalizable === true,
        }
      : EMPTY
  );
  const [message, setMessage] = useState('');
  const isEdit = Boolean(initial?.id);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch(isEdit ? `/api/products/${initial.id}` : '/api/products', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock), personalizable: form.personalizable === true }),
      });
      if (!res.ok) throw new Error(t.failed);
      const data = await res.json();
      setMessage(t.success);
      if (!isEdit) setForm(EMPTY);
      onSubmit(data, isEdit);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 border-2 border-black bg-white shadow-[6px_6px_0_#75aadb]">
      <div className="mb-6">
        <h2 className="font-display text-3xl tracking-wide mb-2">{isEdit ? t.editing : t.heading}</h2>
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.titleLabel}</label>
            <input name="title" value={form.title} onChange={handleChange} className="input-field" placeholder={t.titlePh} required />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.subtitleLabel}</label>
            <input name="subtitle" value={form.subtitle} onChange={handleChange} className="input-field" placeholder={t.subtitlePh} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.priceLabel}</label>
            <input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} className="input-field" placeholder="89.99" required />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.stockLabel}</label>
            <input name="stock" type="number" value={form.stock} onChange={handleChange} className="input-field" placeholder="50" required />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.categoryLabel}</label>
            <select name="category" value={form.category} onChange={handleChange} className="input-field">
              <option>Jerseys</option>
              <option>Apparel</option>
              <option>Accessories</option>
              <option>Collectibles</option>
              <option>General</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input name="featured" type="checkbox" checked={form.featured} onChange={handleChange} className="rounded-none border-black/30 text-black focus:ring-black" />
            <label className="text-sm font-medium">{t.featuredLabel}</label>
          </div>
          <div className="flex items-center gap-2">
            <input name="personalizable" type="checkbox" checked={form.personalizable} onChange={handleChange} className="rounded-none border-black/30 text-black focus:ring-black" />
            <label className="text-sm font-medium">{t.personalizableLabel}</label>
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.imageLabel}</label>
          <input name="image" value={form.image} onChange={handleChange} className="input-field" placeholder="/images/... or https://..." />
          <div className="mt-2">
            <ImageUploadInput labels={t} onUploaded={(url) => setForm((prev) => ({ ...prev, image: url }))} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.descLabel}</label>
          <textarea name="description" value={form.description} onChange={handleChange} className="input-field h-24" placeholder={t.descPh} />
        </div>
        <button type="submit" className="w-auto btn-primary inline-flex items-center gap-2">
          {isEdit ? <Save size={17} /> : <Plus size={18} />}
          {isEdit ? t.save : t.create}
        </button>
      </form>
    </div>
  );
}
