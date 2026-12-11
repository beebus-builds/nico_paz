'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Send, MapPin } from 'lucide-react';
import SunOfMayo from './SunOfMayo';

function localized(lang, path) {
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

export default function Footer({ lang, dict }) {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const f = dict.footer;

  const subscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), source: 'footer', lang }),
      });
      if (res.ok) setDone(true);
    } catch {
      // keep form usable; user can retry
    }
  };

  return (
    <footer className="bg-celeste-deep text-white">
      <div className="flag-bands h-3" aria-hidden="true" />
      <div className="fileteado-strip h-2" aria-hidden="true" />
      <div className="container-custom py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <SunOfMayo className="h-12 w-12" />
              <div>
                <p className="font-display text-3xl leading-none tracking-wide">NICO PAZ</p>
                <p className="text-[11px] uppercase tracking-[0.2em] text-celeste-light">
                  {lang === 'es' ? 'Tienda Oficial · La Albiceleste' : 'Official Store · La Albiceleste'}
                </p>
              </div>
            </div>
            <p className="text-sm text-white/70 max-w-sm leading-relaxed">{f.tagline}</p>
            <p className="mt-4 flex items-center gap-2 text-sm text-white/70">
              <MapPin size={15} className="text-sol" /> {f.fromLine}
            </p>
          </div>

          <nav aria-label={f.exploreTitle}>
            <h3 className="font-display text-xl tracking-wide mb-4 text-sol-light">{f.exploreTitle}</h3>
            <ul className="space-y-2 text-sm">
              {f.links.map((link) => (
                <li key={link.label}>
                  <Link href={localized(lang, link.path)} className="text-white/80 hover:text-white hover:underline underline-offset-4">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="font-display text-xl tracking-wide mb-4 text-sol-light">{f.hinchadaTitle}</h3>
            <p className="text-sm text-white/70 mb-3">{f.hinchadaText}</p>
            {done ? (
              <p className="border border-celeste bg-white/10 px-4 py-3 text-sm font-semibold">{f.thanks}</p>
            ) : (
              <form onSubmit={subscribe} className="flex">
                <label htmlFor="footer-email" className="sr-only">Email</label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={f.emailPlaceholder}
                  className="w-full min-w-0 bg-white/10 border border-white/30 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-celeste"
                />
                <button
                  type="submit"
                  className="shrink-0 bg-sol text-black px-3 py-2 text-sm font-bold uppercase tracking-wider hover:bg-sol-light transition-colors"
                  aria-label={f.subscribeAria}
                >
                  <Send size={16} />
                </button>
              </form>
            )}
          </div>
        </div>

        <nav aria-label={f.officialTitle} className="mt-12 border-t border-white/15 pt-6">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-celeste-light mb-3">{f.officialTitle}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {f.officialLinks.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener" className="text-white/80 hover:text-white hover:underline underline-offset-4">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p className="mt-4 text-[11px] leading-relaxed text-white/40">
          {lang === 'es' ? 'Fotos de productos' : 'Product photos'}:{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Argentina_jerseys_-_National_Historical_Museum.jpg" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white/70">Ministerio de Cultura (CC BY-SA 2.0)</a> ·{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Argentina_nat_football_team_alternate_kit_2026.jpg" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white/70">Fernando Martello (CC BY-SA 4.0)</a> ·{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Attila_Szalai_at_the_ball_in_the_international_match_(October_2020).jpg" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white/70">mlsz.hu (Attribution)</a> ·{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Soccer_ball.jpg" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white/70">Daniel Lobo (CC BY 2.0)</a>
          {' '}— Wikimedia Commons
        </p>

        <div className="mt-6 border-t border-white/15 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Nico Paz — {lang === 'es' ? 'Tienda Oficial' : 'Official Store'}. {f.rights}</p>
          <p>{f.vamos}</p>
        </div>
      </div>
    </footer>
  );
}
