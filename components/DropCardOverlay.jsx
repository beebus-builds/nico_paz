'use client';

import { useEffect, useState } from 'react';
import { Zap, BellRing, CheckCircle2, Loader2 } from 'lucide-react';

function pad(n) {
  return String(Math.max(0, n)).padStart(2, '0');
}

// Product-card drop state: countdown + waitlist form while scheduled,
// a pulsing LIVE badge once the drop releases.
export default function DropCardOverlay({ drop, lang, t }) {
  const [now, setNow] = useState(() => Date.now());
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | form | sending | done | duplicate | error

  const scheduled = drop.phase === 'scheduled';
  const live = drop.phase === 'live';

  useEffect(() => {
    if (!scheduled) return;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, [scheduled]);

  if (live) {
    return (
      <div className="absolute top-3 right-3 z-10">
        <span className="flex items-center gap-1.5 bg-sol border-2 border-black px-2 py-1 text-[10px] font-black uppercase tracking-wider animate-pulse">
          <Zap size={12} aria-hidden="true" /> {t.liveNow}
        </span>
      </div>
    );
  }
  if (!scheduled) return null;

  const diff = Math.max(0, new Date(drop.releaseAt).getTime() - now);
  const units = [
    [Math.floor(diff / 86400000), 'D'],
    [Math.floor(diff / 3600000) % 24, 'H'],
    [Math.floor(diff / 60000) % 60, 'M'],
    [Math.floor(diff / 1000) % 60, 'S'],
  ];

  const join = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/drop-waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dropId: drop.id, email, lang }),
      });
      if (res.status === 409) {
        setStatus('error');
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      setStatus(data.duplicate ? 'duplicate' : 'done');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="absolute inset-0 z-10 bg-black/90 text-white flex flex-col items-center justify-center gap-2 p-4 text-center">
      <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.25em] text-sol">
        <Zap size={13} aria-hidden="true" /> {t.kicker}
      </p>
      <div className="flex gap-1.5" role="timer" aria-label={t.dropIn}>
        {units.map(([v, l]) => (
          <span key={l} className="min-w-10 border border-white/30 bg-white/10 px-1.5 py-1 font-display text-lg leading-none">
            {pad(v)}
            <span className="text-[9px] text-white/60 ml-0.5">{l}</span>
          </span>
        ))}
      </div>
      {drop.note && <p className="text-[11px] text-white/70 max-w-[230px] leading-snug">{drop.note}</p>}

      {(status === 'done' || status === 'duplicate') ? (
        <p className="inline-flex items-start gap-1.5 text-[11px] font-bold text-green-400 text-left">
          <CheckCircle2 size={14} className="shrink-0 mt-0.5" /> {status === 'done' ? t.waitlistDone : t.waitlistDuplicate}
        </p>
      ) : status === 'form' || status === 'sending' ? (
        <form onSubmit={join} className="flex gap-1.5 w-full max-w-[250px]">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 min-w-0 border border-white/40 bg-white/10 px-2 py-1.5 text-[11px] placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-sol"
            placeholder={t.waitlistEmail}
            aria-label={t.waitlistEmail}
            required
            autoFocus
          />
          <button
            type="submit"
            disabled={status === 'sending'}
            className="shrink-0 bg-sol text-black px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider disabled:opacity-60 inline-flex items-center gap-1"
          >
            {status === 'sending' ? <Loader2 size={12} className="animate-spin" /> : <BellRing size={12} />}
            {t.waitlistButton}
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setStatus('form')}
          className="inline-flex items-center gap-1.5 border-2 border-sol bg-sol/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-sol hover:bg-sol hover:text-black transition-colors"
        >
          <BellRing size={13} aria-hidden="true" /> {t.waitlistTitle}
        </button>
      )}
      {status === 'error' && <p className="text-[10px] font-semibold text-red-400">{t.waitlistFailed}</p>}
    </div>
  );
}