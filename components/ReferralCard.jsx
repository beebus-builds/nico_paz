'use client';

import { useEffect, useState } from 'react';
import { Share2, Copy, Check, Gift, Loader2, Trophy } from 'lucide-react';

// "Traé a un Amigo" — claim a referral code, share it, watch the leaderboard.
export default function ReferralCard({ lang, t }) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(null);
  const [stats, setStats] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [copied, setCopied] = useState(null); // 'code' | 'link' | null
  const [busy, setBusy] = useState(false);

  const loadMe = async (mail) => {
    try {
      const res = await fetch(`/api/referrals/me?email=${encodeURIComponent(mail)}`);
      if (res.ok) {
        const data = await res.json();
        setCode(data.code);
        setStats(data);
      }
    } catch { /* ignore */ }
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem('np_ref_email');
      if (saved) {
        setCode(localStorage.getItem('np_ref_code'));
        loadMe(saved);
      }
    } catch { /* ignore */ }
  }, []);

  const claim = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/referrals/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      try {
        localStorage.setItem('np_ref_email', email.trim().toLowerCase());
        localStorage.setItem('np_ref_code', data.code);
      } catch { /* ignore */ }
      setCode(data.code);
      setEmail('');
      await loadMe(email);
    } catch { /* stay on form */ } finally {
      setBusy(false);
    }
  };

  const copy = async (what, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch { /* ignore */ }
  };

  const shareLink = code ? `${window.location.origin}/${lang}?ref=${code}` : '';
  const shareText = `${t.shareText} ${shareLink}`;
  const waShare = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const toggleLeaderboard = async () => {
    if (leaderboard) { setLeaderboard(null); return; }
    try {
      const res = await fetch('/api/referrals/leaderboard');
      setLeaderboard(res.ok ? await res.json() : []);
    } catch { setLeaderboard([]); }
  };

  return (
    <div className="border-2 border-black bg-white p-5 shadow-[6px_6px_0_#75aadb]">
      <p className="flex items-center gap-2 font-display text-2xl tracking-wide mb-1">
        <Gift size={20} className="text-celeste-dark" aria-hidden="true" /> {t.kicker}
      </p>
      <p className="text-xs text-gray-500 mb-4">{t.intro}</p>

      {!code && (
        <form onSubmit={claim} className="space-y-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            placeholder={t.emailPh}
            aria-label={t.emailLabel}
            required
          />
          <button type="submit" disabled={busy} className="w-full py-2.5 btn-primary inline-flex items-center justify-center gap-2 text-xs disabled:opacity-60">
            {busy && <Loader2 size={14} className="animate-spin" />} {t.getCode}
          </button>
        </form>
      )}

      {code && (
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{t.yourCode}</p>
          <div className="flex items-center gap-2 mb-3">
            <span className="font-mono font-black text-2xl tracking-[0.2em] border-2 border-black bg-sol/30 px-3 py-1.5">{code}</span>
            <button type="button" onClick={() => copy('code', code)} aria-label={t.copy} className="border-2 border-black bg-white p-2 hover:bg-celeste transition-colors">
              {copied === 'code' ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
          <p className="text-xs text-gray-600 mb-3">
            {stats && (stats.signedUp > 0 || stats.ordered > 0)
              ? t.stats.replace('{signed}', stats.signedUp).replace('{ordered}', stats.ordered)
              : t.noStats}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => copy('link', shareLink)} className="inline-flex items-center gap-1.5 border-2 border-black bg-white px-3 py-1.5 text-[11px] font-black uppercase tracking-wider hover:bg-celeste transition-colors">
              {copied === 'link' ? <Check size={13} /> : <Share2 size={13} />} {t.shareLink}
            </button>
            <a href={waShare} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 border-2 border-black bg-[#25d366] px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-white hover:bg-[#128c7e] transition-colors">
              {t.shareWa}
            </a>
            <button type="button" onClick={toggleLeaderboard} className="inline-flex items-center gap-1.5 border-2 border-black bg-white px-3 py-1.5 text-[11px] font-black uppercase tracking-wider hover:bg-celeste transition-colors">
              <Trophy size={13} /> {leaderboard ? t.hideLeaderboard : t.leaderboard}
            </button>
          </div>

          {leaderboard && (
            <div className="mt-4 border-t border-black/10 pt-3">
              {leaderboard.length === 0 ? (
                <p className="text-xs text-gray-500">{t.lbEmpty}</p>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-[10px] font-black uppercase tracking-wider text-gray-400">
                      <th className="pb-1">{t.lbColumns.fan}</th>
                      <th className="pb-1 text-right">{t.lbColumns.orders}</th>
                      <th className="pb-1 text-right">{t.lbColumns.joined}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((row, i) => (
                      <tr key={row.fan} className="border-t border-black/5">
                        <td className="py-1 font-semibold">{i + 1}. {row.fan}</td>
                        <td className="py-1 text-right font-black">{row.orders}</td>
                        <td className="py-1 text-right text-gray-500">{row.signups}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}