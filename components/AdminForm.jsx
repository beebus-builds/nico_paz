'use client';

import { useState } from 'react';
import { Plus, Tag } from 'lucide-react';

export default function AdminForm({ onSubmit, t }) {
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    price: '',
    image: '',
    category: 'Jerseys',
    description: '',
    stock: '',
    featured: false,
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          stock: Number(form.stock),
        }),
      });
      if (!res.ok) throw new Error(t.failed);
      const data = await res.json();
      setMessage(t.success);
      setForm({ title: '', subtitle: '', price: '', image: '', category: 'Jerseys', description: '', stock: '', featured: false });
      onSubmit(data);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">{t.heading}</h2>
        <p className="text-gray-500 text-sm">{t.sub}</p>
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded-none border text-sm ${
          message === t.success ? 'bg-black text-white border-black' : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.titleLabel}</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="input-field"
              placeholder={t.titlePh}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.subtitleLabel}</label>
            <input
              name="subtitle"
              value={form.subtitle}
              onChange={handleChange}
              className="input-field"
              placeholder={t.subtitlePh}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.priceLabel}</label>
            <input
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              className="input-field"
              placeholder="89.99"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.stockLabel}</label>
            <input
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
              className="input-field"
              placeholder="50"
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.categoryLabel}</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="input-field"
            >
              <option>Jerseys</option>
              <option>Apparel</option>
              <option>Accessories</option>
              <option>Collectibles</option>
              <option>General</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input
              name="featured"
              type="checkbox"
              checked={form.featured}
              onChange={handleChange}
              className="rounded-none border-black/30 text-black focus:ring-black"
            />
            <label className="text-sm font-medium">{t.featuredLabel}</label>
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.imageLabel}</label>
          <input
            name="image"
            value={form.image}
            onChange={handleChange}
            className="input-field"
            placeholder="https://images.unsplash.com/..."
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.descLabel}</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="input-field h-24"
            placeholder={t.descPh}
          />
        </div>
        <button type="submit" className="w-auto btn-primary">
          <Plus size={18} className="mr-2" /> {t.create}
        </button>
      </form>
    </div>
  );
}
