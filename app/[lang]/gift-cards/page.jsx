'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Gift, Copy, Check, Loader2, Share2 } from 'lucide-react';
import { getDictionary } from '@/lib/i18n/dictionaries';

const PRESETS = [25, 50, 100, 150];

export default function GiftCardsPage() {
  const { lang: langParam } = useParams();
  const lang = langParam === 'en' ? 'en' : 'es';
  const t = getDictionary(lang).giftCards;

  const [amount, setAmount] = useState(50);
  const [custom, setCustom] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle'); // idle | buying | done | error
  const [card, setCard] = useState(null);
  const [copied, setCopied] = useState(false);

  const effectiveAmount = custom ? Number(custom) : amount;

  const buy = async (e) => {
    e.preventDefault();
    setStatus('buying');
    try {
      const res = await fetch('/api/gift-cards/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: effectiveAmount, buyerEmail, recipientEmail, message }),
      });
      if (!res.ok) throw new Error();
      setCard(await res.json());
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  const copyCode = async () => {
    if (!card) return;
    try {
      await navigator.clipboard.writeText(card.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const shareLink = card ? `https://wa.me/?text=${encodeURIComponent(`${t.shareText} ${card.code}`)}` : '#';

  return (
    <section className="pt-36 pb-20 bg-[#f5f8fb] min-h-screen">
      <div className="container-custom max-w-2xl">
        <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">
          <Gift size={15} /> {t.kicker}
        </p>
        <h1 className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95] mb-3">
          {t.titleA} <span className="text-celeste-dark">{t.titleB}</span>
        </h1>
        <p className="text-gray-500 text-sm mb-10 max-w-lg">{t.intro}</p>

        {status === 'done' && card ? (
          <div className="border-2 border-black bg-white p-6 sm:p-8 shadow-[10px_10px_0_#f6b40e] text-center">
            <p className="font-display text-3xl tracking-wide mb-1">{t.doneTitle}</p>
            <p className="text-sm text-gray-500 mb-6">{t.doneText}</p>
            <div className="inline-block border-2 border-black bg-sol/30 px-6 py-4 mb-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">{t.codeLabel}</p>
              <p className="font-mono font-black text-3xl tracking-[0.15em]">{card.code}</p>
            </div>
            <p className="text-xs text-gray-500 mb-6">
              ${card.balance.toFixed(2)} · {t.expires}:{' '}
              {new Date(card.expiresAt).toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              <button type="button" onClick={copyCode} className="inline-flex items-center gap-2 border-2 border-black bg-white px-4 py-2 text-xs font-black uppercase tracking-wider hover:bg-celeste transition-colors">
                {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? t.copied : t.copy}
              </button>
              <a href={shareLink} target="_blank" rel="noopener" className="inline-flex items-center gap-2 border-2 border-black bg-[#25d366] px-4 py-2 text-xs font-black uppercase tracking-wider text-white hover:bg-[#128c7e] transition-colors">
                <Share2 size={14} /> {t.shareWa}
              </a>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href={`/${lang}/shop`} className="btn-primary inline-block text-sm">{t.shopNow}</Link>
              <button
                type="button"
                onClick={() => { setStatus('idle'); setCard(null); setCustom(''); setMessage(''); }}
                className="border-2 border-black px-4 py-2 text-sm font-bold uppercase tracking-wider hover:bg-black hover:text-white transition-colors"
              >
                {t.another}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={buy} className="border-2 border-black bg-white p-6 shadow-[8px_8px_0_#75aadb] space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{t.amountsLabel}</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {PRESETS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => { setAmount(v); setCustom(''); }}
                    className={`border-2 border-black px-4 py-2 font-black text-sm transition-colors ${
                      !custom && amount === v ? 'bg-black text-white' : 'bg-white hover:bg-celeste'
                    }`}
                  >
                    ${v}
                  </button>
                ))}
                <input
                  type="number"
                  min="5"
                  max="500"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  className="input-field w-28"
                  placeholder={t.customPh}
                  aria-label={t.customLabel}
                />
              </div>
              <p className="font-display text-2xl tracking-wide">
                {t.amountValue}: <span className="text-celeste-dark">${(Number.isFinite(effectiveAmount) ? effectiveAmount : 0).toFixed(2)}</span>
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="gc-buyer" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.buyerEmail}</label>
                <input id="gc-buyer" type="email" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} className="input-field" placeholder="you@example.com" required />
              </div>
              <div>
                <label htmlFor="gc-recipient" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.recipientEmail}</label>
                <input id="gc-recipient" type="email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} className="input-field" placeholder={t.recipientPh} />
              </div>
            </div>

            <div>
              <label htmlFor="gc-message" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.messageLabel}</label>
              <textarea id="gc-message" value={message} onChange={(e) => setMessage(e.target.value)} className="input-field h-20" placeholder={t.messagePh} maxLength={300} />
            </div>

            <button type="submit" disabled={status === 'buying' || !(effectiveAmount >= 5 && effectiveAmount <= 500)} className="w-full py-4 btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-60">
              {status === 'buying' && <Loader2 size={16} className="animate-spin" />}
              <Gift size={16} /> {t.buy} — ${ (Number.isFinite(effectiveAmount) ? effectiveAmount : 0).toFixed(2)}
            </button>
            <p className="text-[11px] text-gray-400 text-center">{t.demoNote}</p>
            {status === 'error' && <p className="text-sm font-semibold text-red-600 text-center">{t.failed}</p>}
          </form>
        )}
      </div>
    </section>
  );
}