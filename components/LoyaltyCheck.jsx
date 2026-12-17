'use client';

import { useState } from 'react';
import { Trophy, Loader2 } from 'lucide-react';

// "La Cancha 10" — fans check their points/tier by email (no login needed).
export default function LoyaltyCheck({ lang, t }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | found
  const [data, setData] = useState(null);

  const check = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch(`/api/loyalty?email=${encodeURIComponent(email)}`);
      if (!res.ok) throw new Error();
      setData(await res.json());
      setStatus('found');
    } catch {
      setStatus('idle');
    }
  };

  const tierName = data ? t.tiers[data.tier] : '';
  const progress =
    data && data.nextMin
      ? Math.min(100, Math.round(((data.points - (data.points >= 0 ? 0 : 0)) / data.nextMin) * 100))
      : 100;

  return (
    <div className="border-2 border-black bg-white p-5 shadow-[6px_6px_0_#f6b40e]">
      <p className="flex items-center gap-2 font-display text-2xl tracking-wide mb-1">
        <Trophy size={20} className="text-sol" aria-hidden="true" /> {t.widgetTitle}
      </p>
      <p className="text-xs text-gray-500 mb-4">{t.intro}</p>

      {status !== 'found' && (
        <form onSubmit={check} className="space-y-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder={t.emailPh}
            aria-label={t.emailLabel}
            required
          />
          <button type="submit" disabled={status === 'loading'} className="w-full py-2.5 btn-primary inline-flex items-center justify-center gap-2 text-xs disabled:opacity-60">
            {status === 'loading' && <Loader2 size={14} className="animate-spin" />}
            {t.check}
          </button>
        </form>
      )}

      {status === 'found' && data && (
        <div>
          {!data.member && data.points === 0 ? (
            <p className="text-sm text-gray-600">{t.notMember}</p>
          ) : (
            <>
              <div className="flex items-baseline justify-between mb-1">
                <span className="font-display text-3xl tracking-wide text-celeste-dark">{tierName}</span>
                <span className="font-black">{data.points} {t.points}</span>
              </div>
              <div className="h-2.5 bg-black/10 border border-black/20 mb-2">
                <div className="h-full bg-sol border-r-2 border-black transition-all duration-700" style={{ width: `${Math.max(4, progress)}%` }} />
              </div>
              <p className="text-[11px] text-gray-500 mb-3">
                {data.next ? t.toNext.replace('{n}', data.nextMin - data.points).replace('{tier}', t.tiers[data.next]) : t.maxTier}
              </p>
              <p className="text-xs text-gray-600 leading-relaxed border-t border-black/10 pt-3">{t.tierDescriptions[data.tier]}</p>
            </>
          )}
          <button type="button" onClick={() => { setStatus('idle'); setData(null); setEmail(''); }} className="mt-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 hover:text-black underline underline-offset-4">
            {t.check} →
          </button>
        </div>
      )}
    </div>
  );
}