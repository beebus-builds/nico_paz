'use client';

import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Copy, Check, Trophy } from 'lucide-react';
import PredictionBox from './PredictionBox';

// Phase is recomputed client-side so the band flips to MATCH DAY live,
// without needing a rebuild (the home page is statically generated).
function phaseFor(kickoff, now) {
  const k = new Date(kickoff).getTime();
  if (!Number.isFinite(k)) return 'past';
  if (now < k) return 'upcoming';
  if (now <= k + 2.5 * 60 * 60 * 1000) return 'matchday';
  return 'past';
}

function pad(n) {
  return String(Math.max(0, n)).padStart(2, '0');
}

function Countdown({ kickoff, now, t }) {
  const diff = Math.max(0, new Date(kickoff).getTime() - now);
  const units = [
    [Math.floor(diff / 86400000), t.countdownDays],
    [Math.floor(diff / 3600000) % 24, t.countdownHours],
    [Math.floor(diff / 60000) % 60, t.countdownMinutes],
    [Math.floor(diff / 1000) % 60, t.countdownSeconds],
  ];
  return (
    <div className="flex gap-2 sm:gap-3" role="timer" aria-label={t.sectionAria}>
      {units.map(([value, label]) => (
        <div key={label} className="min-w-[64px] border border-white/25 bg-white/10 px-3 py-2.5 text-center sm:min-w-[76px]">
          <div className="font-display text-3xl sm:text-4xl leading-none text-sol">{pad(value)}</div>
          <div className="mt-1 text-[9px] font-black uppercase tracking-[0.2em] text-white/60">{label}</div>
        </div>
      ))}
    </div>
  );
}

export default function MatchDaySection({ lang, t, predictions: pt }) {
  const [matches, setMatches] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch('/api/matches')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => alive && setMatches(Array.isArray(data) ? data : []))
      .catch(() => alive && setMatches([]));
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      alive = false;
      clearInterval(tick);
    };
  }, []);

  const active = useMemo(() => {
    if (!matches) return null;
    return (
      matches
        .map((m) => ({ ...m, livePhase: phaseFor(m.kickoff, now) }))
        .find((m) => m.livePhase !== 'past') || null
    );
  }, [matches, now]);

  // Nothing to show until the fetch resolves (keeps SSR/CSR markup identical).
  if (!matches || !active) return null;

  const locale = lang === 'es' ? 'es-AR' : 'en-US';
  const kickoffDate = new Date(active.kickoff);
  const prefix = active.homeAway === 'away' ? t.at : t.vs;
  const dateLine = kickoffDate.toLocaleString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(active.discountCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked — the code is visible on screen anyway.
    }
  };

  if (active.livePhase === 'matchday') {
    return (
      <section className="relative overflow-hidden bg-sol text-black border-y-2 border-black" aria-label={t.matchdayKicker}>
        <div className="container-custom py-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.25em]">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-black opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-black" />
              </span>
              {t.matchdayKicker} · {active.competition || t.defaultCompetition}
            </p>
            <h2 className="font-display text-4xl sm:text-5xl tracking-wide leading-none mt-2">
              {t.matchdayTitle} <span className="underline decoration-black decoration-4 underline-offset-4">{prefix.toUpperCase()} {active.opponent.toUpperCase()}</span>
            </h2>
            <p className="text-sm mt-2 max-w-xl leading-relaxed">{t.matchdayText}</p>
          </div>
          {active.discountCode && (
            <div className="shrink-0 border-2 border-black bg-white px-6 py-4 text-center shadow-[6px_6px_0_rgba(0,0,0,0.85)]">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">{t.discountTitle}</p>
              <p className="font-display text-3xl tracking-[0.2em] mt-1">{active.discountCode}</p>
              {active.discountPercent > 0 && (
                <p className="text-xs text-gray-600 mt-1">{t.discountNote.replace('{percent}', active.discountPercent)}</p>
              )}
              <button
                type="button"
                onClick={copyCode}
                className="mt-3 inline-flex items-center gap-2 border-2 border-black bg-celeste px-4 py-2 text-[11px] font-black uppercase tracking-wider hover:bg-sol transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? t.copied : t.copyCode}
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-black text-white border-y-2 border-black" aria-label={t.sectionAria}>
      <span className="font-display absolute -right-6 -bottom-10 text-[11rem] leading-none text-white/5 select-none pointer-events-none" aria-hidden="true">
        10
      </span>
      <div className="container-custom relative py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-sol mb-2">
            <CalendarDays size={15} /> {t.nextKicker}
            {active.competition && <span className="text-white/50">· {active.competition}</span>}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl tracking-wide leading-none">
            {prefix} <span className="text-celeste">{active.opponent.toUpperCase()}</span>
          </h2>
          <p className="mt-2 text-sm text-white/70 first-letter:uppercase">{dateLine}</p>
          {(active.venue || active.city) && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-white/50">
              <Trophy size={13} aria-hidden="true" />
              {[active.venue, active.city].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
        <Countdown kickoff={active.kickoff} now={now} t={t} />
      </div>
      {pt && (
        <div className="container-custom relative pb-8">
          <PredictionBox match={active} lang={lang} t={pt} />
        </div>
      )}
      <div className="flag-bands relative h-2" aria-hidden="true" />
    </section>
  );
}