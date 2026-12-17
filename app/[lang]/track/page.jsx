'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ClipboardList, CheckCircle2, Truck, PackageCheck, SearchX, Loader2 } from 'lucide-react';
import { getDictionary } from '@/lib/i18n/dictionaries';

const STEPS = [
  { key: 'pending', Icon: ClipboardList },
  { key: 'confirmed', Icon: CheckCircle2 },
  { key: 'shipped', Icon: Truck },
  { key: 'delivered', Icon: PackageCheck },
];

export default function TrackPage() {
  const { lang: langParam } = useParams();
  const lang = langParam === 'en' ? 'en' : 'es';
  const t = getDictionary(lang).track;

  const [order, setOrder] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | found | notFound | invalidEmail
  const [result, setResult] = useState(null);

  // Pre-fill from ?order= links (e.g. the checkout confirmation page).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const o = params.get('order');
    if (o) setOrder(o.replace(/^#/, ''));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setResult(null);
    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order, email }),
      });
      if (res.status === 404) return setStatus('notFound');
      if (res.status === 400) return setStatus('invalidEmail');
      if (!res.ok) throw new Error();
      setResult(await res.json());
      setStatus('found');
    } catch {
      setStatus('notFound');
    }
  };

  const currentIdx = result ? STEPS.findIndex((s) => s.key === result.status) : -1;
  const cancelled = result?.status === 'cancelled';

  return (
    <section className="pt-36 pb-20 bg-[#f5f8fb] min-h-screen">
      <div className="container-custom max-w-2xl">
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">{t.kicker}</p>
        <h1 className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95] mb-3">{t.titleA} <span className="text-celeste-dark">{t.titleB}</span></h1>
        <p className="text-gray-500 text-sm mb-10 max-w-lg">{t.intro}</p>

        <form onSubmit={handleSubmit} className="border-2 border-black bg-white p-6 shadow-[8px_8px_0_#75aadb] space-y-4">
          <div>
            <label htmlFor="track-order" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.orderLabel}</label>
            <input
              id="track-order"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="input-field font-mono uppercase"
              placeholder={t.orderPh}
              required
            />
          </div>
          <div>
            <label htmlFor="track-email" className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.emailLabel}</label>
            <input
              id="track-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder={t.emailPh}
              required
            />
          </div>
          <button type="submit" disabled={status === 'loading'} className="w-full py-4 btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-60">
            {status === 'loading' && <Loader2 size={16} className="animate-spin" />}
            {t.submit}
          </button>
          <p className="text-[11px] text-gray-400 text-center">{t.privacy}</p>
        </form>

        {status === 'invalidEmail' && <p className="mt-4 text-sm font-semibold text-red-600">{t.invalidEmail}</p>}
        {status === 'notFound' && (
          <p className="mt-4 inline-flex items-center gap-2 border-2 border-black bg-white px-4 py-3 text-sm font-semibold">
            <SearchX size={17} className="text-red-600" /> {t.notFound}
          </p>
        )}

        {status === 'found' && result && (
          <div className="mt-8 border-2 border-black bg-white p-6 shadow-[8px_8px_0_#f6b40e]">
            <div className="flex flex-wrap justify-between items-baseline gap-2 mb-6">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t.orderLabel}</p>
                <p className="font-mono font-bold text-xl">#{result.id}</p>
              </div>
              <p className="text-xs text-gray-500">
                {new Date(result.createdAt).toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>

            {cancelled ? (
              <p className="border-2 border-red-200 bg-red-50 text-red-700 text-sm font-semibold p-4">{t.cancelled}</p>
            ) : (
              <ol className="mb-8" aria-label={t.timeline}>
                {STEPS.map((step, i) => {
                  const done = i <= currentIdx;
                  const active = i === currentIdx;
                  return (
                    <li key={step.key} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <span
                          className={`flex h-10 w-10 items-center justify-center border-2 border-black ${
                            done ? (active ? 'bg-sol' : 'bg-celeste') : 'bg-white text-gray-300'
                          }`}
                        >
                          <step.Icon size={18} />
                        </span>
                        {i < STEPS.length - 1 && <span className={`w-0.5 flex-1 min-h-6 ${i < currentIdx ? 'bg-black' : 'bg-black/15'}`} />}
                      </div>
                      <div className="pb-6">
                        <p className={`font-bold text-sm ${done ? '' : 'text-gray-400'}`}>{t.steps[step.key]}</p>
                        {active && <p className="text-[11px] font-black uppercase tracking-wider text-celeste-dark mt-0.5">{t.currentStep}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            <ul className="text-sm text-gray-700 space-y-1 border-t border-black/10 pt-4 mb-3">
              {result.items.map((item, idx) => (
                <li key={idx} className="flex justify-between gap-4">
                  <span>{item.title} × {item.quantity}</span>
                  <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <p className="text-right font-black">{t.total}: ${Number(result.total).toFixed(2)}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${lang}/shop`} className="btn-primary inline-block text-sm">{t.backToShop}</Link>
              <Link href={`/${lang}/contact`} className="inline-block border-2 border-black px-4 py-2 text-sm font-bold uppercase tracking-wider hover:bg-black hover:text-white transition-colors">{t.needHelp}</Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}