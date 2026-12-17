'use client';

import Link from 'next/link';
import { Package } from 'lucide-react';

// Bundle teaser card — used on culture page, product pages and bundles page.
export default function BundleCard({ bundle, lang, t }) {
  const name = bundle.name?.[lang] || bundle.name?.en || bundle.slug;
  const image = bundle.image || bundle.items?.[0]?.image || '';
  const savings = bundle.originalPrice - bundle.bundlePrice;

  return (
    <Link
      href={`/${lang}/bundle/${bundle.slug}`}
      className="group block border-2 border-black bg-white card-hover overflow-hidden"
    >
      <div className="relative h-44 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {bundle.discountPercent > 0 && (
          <span className="absolute top-3 left-3 flex h-7 items-center bg-sol border border-black px-2 text-[11px] text-black font-black tracking-wider uppercase">
            −{bundle.discountPercent}%
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-celeste-dark mb-1">
          <Package size={12} /> {t.kicker} · {bundle.items?.length || 0} {t.items}
        </p>
        <h3 className="font-display text-2xl tracking-wide leading-none group-hover:text-celeste-dark transition-colors">{name}</h3>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-bold">${bundle.bundlePrice.toFixed(2)}</span>
          {savings > 0 && <span className="text-xs text-gray-400 line-through">${bundle.originalPrice.toFixed(2)}</span>}
        </div>
      </div>
    </Link>
  );
}