'use client';

import { useState } from 'react';
import { Plus, Save } from 'lucide-react';
import ImageUploadInput from './ImageUploadInput';

const EMPTY = {
  titleEn: '', titleEs: '', excerptEn: '', excerptEs: '', bodyEn: '', bodyEs: '',
  category: 'Team', image: '', slug: '', publishedAt: new Date().toISOString().slice(0, 16), featured: false, status: 'published',
};

export default function PostForm({ t, initial = null, onSubmit }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          titleEn: initial.title?.en || '', titleEs: initial.title?.es || '',
          excerptEn: initial.excerpt?.en || '', excerptEs: initial.excerpt?.es || '',
          bodyEn: initial.body?.en || '', bodyEs: initial.body?.es || '',
          category: initial.category || 'Team', image: initial.image || '', slug: initial.slug || '',
          publishedAt: (initial.publishedAt || new Date().toISOString()).slice(0, 16),
          featured: initial.featured === true,
          status: initial.status || 'published',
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
    const body = {
      title: { en: form.titleEn, es: form.titleEs },
      excerpt: { en: form.excerptEn, es: form.excerptEs },
      body: { en: form.bodyEn, es: form.bodyEs },
      category: form.category,
      image: form.image,
      slug: form.slug,
      publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : undefined,
      featured: form.featured,
      status: form.status,
    };
    try {
      const res = await fetch(isEdit ? `/api/posts/${initial.id}` : '/api/posts', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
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

  const field = (label, name, value, props = {}) => (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1" htmlFor={`pf-${name}`}>{label}</label>
      <input id={`pf-${name}`} name={name} value={value} onChange={handleChange} className="input-field" {...props} />
    </div>
  );

  const area = (label, name, value) => (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1" htmlFor={`pf-${name}`}>{label}</label>
      <textarea id={`pf-${name}`} name={name} value={value} onChange={handleChange} className="input-field h-36" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto p-6 border-2 border-black bg-white shadow-[6px_6px_0_#f6b40e]">
      <h2 className="font-display text-3xl tracking-wide mb-5">{isEdit ? t.editPost : t.newPost}</h2>
      {message && (
        <div className={`mb-4 p-3 border text-sm ${message === t.success ? 'bg-black text-white border-black' : 'bg-red-50 text-red-700 border-red-200'}`}>
          {message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          {field(t.titleEn, 'titleEn', form.titleEn, { required: true })}
          {field(t.titleEs, 'titleEs', form.titleEs)}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {field(t.excerptEn, 'excerptEn', form.excerptEn)}
          {field(t.excerptEs, 'excerptEs', form.excerptEs)}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {area(t.bodyEn, 'bodyEn', form.bodyEn)}
          {area(t.bodyEs, 'bodyEs', form.bodyEs)}
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1" htmlFor="pf-category">{t.category}</label>
            <select id="pf-category" name="category" value={form.category} onChange={handleChange} className="input-field">
              <option>Team</option>
              <option>News</option>
              <option>Culture</option>
              <option>Store</option>
              <option>Community</option>
            </select>
          </div>
          {field(t.date, 'publishedAt', form.publishedAt, { type: 'datetime-local' })}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1" htmlFor="pf-status">{t.status}</label>
            <select id="pf-status" name="status" value={form.status} onChange={handleChange} className="input-field">
              <option value="published">{t.statusPublish}</option>
              <option value="draft">{t.statusDraft}</option>
            </select>
          </div>
          <div className="flex items-center gap-2 self-end pb-2">
            <input id="pf-featured" name="featured" type="checkbox" checked={form.featured} onChange={handleChange} className="rounded-none border-black/30 text-black focus:ring-black" />
            <label className="text-sm font-medium" htmlFor="pf-featured">{t.featured}</label>
          </div>
        </div>
        {field(t.imageUrl, 'image', form.image, { placeholder: '/images/nico-paz-hero.jpg' })}
        <ImageUploadInput labels={t} onUploaded={(url) => setForm((prev) => ({ ...prev, image: url }))} />
        {field(t.slug, 'slug', form.slug, { placeholder: 'my-post-slug' })}
        <button type="submit" className="btn-primary inline-flex items-center gap-2">
          {isEdit ? <Save size={17} /> : <Plus size={18} />}
          {isEdit ? t.save : t.create}
        </button>
      </form>
    </div>
  );
}
