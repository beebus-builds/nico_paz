'use client';

import { useState } from 'react';
import { Plus, Save, CalendarDays } from 'lucide-react';

const EMPTY = {
  opponent: '',
  competition: '',
  kickoff: '',
  venue: '',
  city: '',
  homeAway: 'home',
  discountCode: '',
  discountPercent: '',
};

// datetime-local values are timezone-naive; convert to/from ISO safely.
function isoToLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function MatchForm({ t, onSubmit, initial = null }) {
  const [form, setForm] = useState(() =>
    initial
      ? {
          opponent: initial.opponent || '',
          competition: initial.competition || '',
          kickoff: isoToLocalInput(initial.kickoff),
          venue: initial.venue || '',
          city: initial.city || '',
          homeAway: initial.homeAway || 'home',
          discountCode: initial.discountCode || '',
          discountPercent: initial.discountPercent ?? '',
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
      const res = await fetch(isEdit ? `/api/matches/${initial.id}` : '/api/matches', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          kickoff: form.kickoff ? new Date(form.kickoff).toISOString() : '',
          discountPercent: Number(form.discountPercent) || 0,
        }),
      });
      if (!res.ok) throw new Error(t.failed);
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
          <CalendarDays size={26} className="text-celeste-dark" /> {isEdit ? t.editing : t.heading}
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.opponent}</label>
            <input name="opponent" value={form.opponent} onChange={handleChange} className="input-field" placeholder={t.opponentPh} required />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.competition}</label>
            <input name="competition" value={form.competition} onChange={handleChange} className="input-field" placeholder={t.competitionPh} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.kickoff}</label>
            <input name="kickoff" type="datetime-local" value={form.kickoff} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.homeAway}</label>
            <select name="homeAway" value={form.homeAway} onChange={handleChange} className="input-field">
              <option value="home">{t.homeOptions.home}</option>
              <option value="away">{t.homeOptions.away}</option>
              <option value="neutral">{t.homeOptions.neutral}</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.venue}</label>
            <input name="venue" value={form.venue} onChange={handleChange} className="input-field" placeholder={t.venuePh} />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.city}</label>
            <input name="city" value={form.city} onChange={handleChange} className="input-field" placeholder={t.cityPh} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.discountCode}</label>
            <input name="discountCode" value={form.discountCode} onChange={handleChange} className="input-field uppercase" placeholder={t.discountCodePh} />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.discountPercent}</label>
            <input name="discountPercent" type="number" min="0" max="100" value={form.discountPercent} onChange={handleChange} className="input-field" placeholder="15" />
          </div>
        </div>
        <p className="text-[11px] text-gray-400">{t.discountHint}</p>
        <button type="submit" className="w-auto btn-primary inline-flex items-center gap-2">
          {isEdit ? <Save size={17} /> : <Plus size={18} />}
          {isEdit ? t.save : t.create}
        </button>
      </form>
    </div>
  );
}