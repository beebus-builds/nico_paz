'use client';

import { useEffect, useState } from 'react';
import BundleCard from './BundleCard';

// "Complete the ritual" — bundles containing the current product.
// Client-fetched so statically generated product pages stay fresh.
export default function BundleStrip({ productId, lang, t }) {
  const [bundles, setBundles] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/bundles')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!alive) return;
        setBundles(
          (Array.isArray(data) ? data : []).filter((b) => (b.items || []).some((i) => i.id === productId))
        );
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [productId]);

  if (!bundles || bundles.length === 0) return null;

  return (
    <div className="mt-16">
      <div className="fileteado-strip h-2 mb-10" aria-hidden="true" />
      <h2 className="font-display text-4xl tracking-wide mb-2">{t.completeRitual}</h2>
      <p className="text-sm uppercase tracking-wider text-gray-400 mb-8">{t.kicker}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {bundles.map((b) => (
          <BundleCard key={b.id} bundle={b} lang={lang} t={t} />
        ))}
      </div>
    </div>
  );
}