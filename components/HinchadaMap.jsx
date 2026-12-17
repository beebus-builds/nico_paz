'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Globe2, ShieldCheck, Camera } from 'lucide-react';
import SunOfMayo from './SunOfMayo';

// "La Hinchada Global" — anonymous city-level stats from real orders.
// Client-fetched so the statically generated home page stays fresh without rebuilds.
export default function HinchadaMap({ lang, t }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/fans')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && setData(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!data || data.totalOrders === 0) return null;

  const max = Math.max(...data.cities.map((c) => c.orders), 1);

  return (
    <section className="py-16 bg-celeste-deep text-white relative overflow-hidden" aria-labelledby="hinchada-title">
      <span className="font-display absolute -left-8 -bottom-12 text-[13rem] leading-none text-white/5 select-none pointer-events-none" aria-hidden="true">
        10
      </span>
      <div className="container-custom relative">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 items-center">
          <div>
            <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-sol mb-3">
              <SunOfMayo className="h-6 w-6" /> {t.kicker}
            </p>
            <h2 id="hinchada-title" className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95] mb-4">
              {t.titleA} <span className="text-sol">{t.titleB}</span>
            </h2>
            <p className="text-white/70 text-sm leading-relaxed max-w-md mb-8">{t.intro}</p>
            <div className="flex gap-10">
              <div>
                <div className="font-display text-6xl text-sol leading-none">{data.totalOrders}</div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-white/60 mt-2">{t.ordersLabel}</div>
              </div>
              <div>
                <div className="font-display text-6xl leading-none">{data.cities.length}</div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-white/60 mt-2">{t.citiesLabel}</div>
              </div>
            </div>
            <p className="mt-8 inline-flex items-center gap-2 text-[11px] text-white/50">
              <ShieldCheck size={14} aria-hidden="true" /> {t.privacy}
            </p>
            {t.wallLink && (
              <div className="mt-4">
                <Link
                  href={`/${lang}/hinchada`}
                  className="inline-flex items-center gap-2 border-2 border-sol bg-sol/10 px-4 py-2 text-[11px] font-black uppercase tracking-wider text-sol hover:bg-sol hover:text-black transition-colors"
                >
                  <Camera size={14} aria-hidden="true" /> {t.wallLink}
                </Link>
              </div>
            )}
          </div>

          <div className="border-2 border-black bg-white text-black p-6 sm:p-8 shadow-[10px_10px_0_#f6b40e]">
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-6">
              <Globe2 size={15} aria-hidden="true" /> {t.topCities}
            </p>
            <ul className="space-y-4">
              {data.cities.map((c, i) => (
                <li key={c.city}>
                  <div className="flex justify-between items-baseline text-sm mb-1">
                    <span className="font-bold">
                      <span className="text-gray-400 font-mono text-xs mr-2">{String(i + 1).padStart(2, '0')}</span>
                      {c.city}
                    </span>
                    <span className="font-black">{c.orders}</span>
                  </div>
                  <div className="h-2.5 bg-black/10 border border-black/20">
                    <div
                      className="h-full bg-celeste border-r-2 border-black transition-all duration-700"
                      style={{ width: `${Math.max(6, Math.round((c.orders / max) * 100))}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}