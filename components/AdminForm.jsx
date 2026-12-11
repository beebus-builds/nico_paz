'use client';

import { useState } from 'react';
import { Plus, Tag } from 'lucide-react';

export default function AdminForm({ onSubmit }) {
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
      if (!res.ok) throw new Error('Failed to create product');
      const data = await res.json();
      setMessage('Product created successfully!');
      setForm({ title: '', subtitle: '', price: '', image: '', category: 'Jerseys', description: '', stock: '', featured: false });
      onSubmit(data);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Add Product</h2>
        <p className="text-gray-500 text-sm">Create a new product in the store.</p>
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded-none border text-sm ${
          message.includes('successfully') ? 'bg-black text-white border-black' : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g. Nico Paz Home Jersey"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Subtitle</label>
            <input
              name="subtitle"
              value={form.subtitle}
              onChange={handleChange}
              className="input-field"
              placeholder="e.g. PAZ · 10"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Price ($)</label>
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
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Stock</label>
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
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Category</label>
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
            <label className="text-sm font-medium">Featured product</label>
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Image URL</label>
          <input
            name="image"
            value={form.image}
            onChange={handleChange}
            className="input-field"
            placeholder="https://images.unsplash.com/..."
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            className="input-field h-24"
            placeholder="Describe the product..."
          />
        </div>
        <button type="submit" className="w-auto btn-primary">
          <Plus size={18} className="mr-2" /> Create Product
        </button>
      </form>
    </div>
  );
}
