'use client';

import { useState } from 'react';
import { Target, Users, Loader2, CheckCircle2 } from 'lucide-react';

// Score prediction widget — lives inside the black match countdown band.
export default function PredictionBox({ match, lang, t }) {
  const [open, setOpen] = useState(false);
  const [home, setHome] = useState('');
  const [away, setAway] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [total, setTotal] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [leaderboard, setLeaderboard] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');
    try {
      const res = await fetch('/api/predictions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matchId: match.id, email, home, away }),
      });
      if (res.status === 409) {
        setStatus('error');
        setErrorMsg(t.locked);
        return;
      }
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(res.status === 404 ? t.notFound : t.invalid);
        return;
      }
      const data = await res.json();
      setTotal(data.total);
      setStatus('done');
    } catch {
      setStatus('error');
      setErrorMsg(t.invalid);
    }
  };

  const toggleLeaderboard = async () => {
    if (leaderboard) {
      setLeaderboard(null);
      return;
    }
    try {
      const res = await fetch(`/api/predictions?matchId=${encodeURIComponent(match.id)}`);
      setLeaderboard(res.ok ? await res.json() : []);
    } catch {
      setLeaderboard([]);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 border-2 border-sol bg-sol/10 px-4 py-2 text-[11px] font-black uppercase tracking-wider text-sol hover:bg-sol hover:text-black transition-colors"
      >
        <Target size={14} aria-hidden="true" /> {t.title}
      </button>
    );
  }

  return (
    <div className="border-2 border-sol/60 bg-white/5 p-4 sm:p-5">
      <p className="flex items-center gap-2 font-display text-2xl tracking-wide text-sol mb-1">
        <Target size={20} aria-hidden="true" /> {t.title}
      </p>
      <p className="text-xs text-white/60 mb-4 max-w-md">{t.intro}</p>

      {status === 'done' ? (
        <div className="space-y-3">
          <p className="inline-flex items-center gap-2 text-sm font-bold text-green-400">
            <CheckCircle2 size={17} /> {t.success.replace('{n}', total ?? 0)}
          </p>
          <div>
            <button
              type="button"
              onClick={toggleLeaderboard}
              className="inline-flex items-center gap-2 border border-white/30 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-white/80 hover:bg-white/10 transition-colors"
            >
              <Users size={13} /> {leaderboard ? t.hideLeaderboard : `${t.leaderboard} (${leaderboard?.length ?? '?'})`}
            </button>
            {leaderboard && (
              <div className="mt-3 overflow-x-auto">
                {leaderboard.length === 0 ? (
                  <p className="text-xs text-white/50">{t.lbEmpty}</p>
                ) : (
                  <table className="w-full max-w-md text-xs">
                    <thead>
                      <tr className="text-left text-[10px] font-black uppercase tracking-wider text-white/40">
                        <th className="pb-1">{t.lbColumns.fan}</th>
                        <th className="pb-1 text-center">{t.lbColumns.score}</th>
                        <th className="pb-1 text-right">{t.lbColumns.result}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboard.map((p, i) => (
                        <tr key={i} className="border-t border-white/10">
                          <td className="py-1 font-semibold text-white/80">{p.fan}</td>
                          <td className="py-1 text-center font-mono font-bold text-sol">
                            {p.home}–{p.away}
                            {p.code && <span className="ml-2 text-[9px] bg-sol text-black px-1 py-0.5 font-black">{p.code}</span>}
                          </td>
                          <td className="py-1 text-right text-white/60">
                            {p.result ? t.results[p.result] || p.result : t.results.pending}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="pred-home" className="block text-[10px] font-black uppercase tracking-wider text-white/50 mb-1">
                {t.homeScore}
              </label>
              <input
                id="pred-home"
                type="number"
                min="0"
                max="20"
                value={home}
                onChange={(e) => setHome(e.target.value)}
                className="w-16 border border-white/30 bg-white/10 px-2 py-2 text-center font-bold text-white focus:outline-none focus:ring-1 focus:ring-sol"
                required
              />
            </div>
            <span className="font-display text-2xl text-white/40 pb-2">–</span>
            <div>
              <label htmlFor="pred-away" className="block text-[10px] font-black uppercase tracking-wider text-white/50 mb-1">
                {t.awayScore.replace('{opponent}', match.opponent)}
              </label>
              <input
                id="pred-away"
                type="number"
                min="0"
                max="20"
                value={away}
                onChange={(e) => setAway(e.target.value)}
                className="w-16 border border-white/30 bg-white/10 px-2 py-2 text-center font-bold text-white focus:outline-none focus:ring-1 focus:ring-sol"
                required
              />
            </div>
            <div className="flex-1 min-w-40">
              <label htmlFor="pred-email" className="block text-[10px] font-black uppercase tracking-wider text-white/50 mb-1">
                Email
              </label>
              <input
                id="pred-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-white/30 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-sol"
                placeholder={t.emailPh}
                required
              />
            </div>
            <button
              type="submit"
              disabled={status === 'sending'}
              className="bg-sol text-black px-4 py-2 text-[11px] font-black uppercase tracking-wider hover:bg-white transition-colors disabled:opacity-60 inline-flex items-center gap-2"
            >
              {status === 'sending' && <Loader2 size={13} className="animate-spin" />} {t.submit}
            </button>
          </div>
          {status === 'error' && <p className="text-xs font-semibold text-red-400">{errorMsg}</p>}
        </form>
      )}
    </div>
  );
}