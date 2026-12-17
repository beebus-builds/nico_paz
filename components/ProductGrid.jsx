'use client';

import { useEffect, useState } from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({ products, lang, t }) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dropMap, setDropMap] = useState({});
  const categories = ['all', ...new Set(products.map((p) => p.category))];

  // Active drops (scheduled/live) keyed by product — client-fetched so the
  // countdowns and LIVE badges stay fresh on statically generated pages.
  useEffect(() => {
    let alive = true;
    fetch('/api/drops')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!alive || !Array.isArray(data)) return;
        const map = {};
        for (const drop of data) {
          if (drop.phase === 'scheduled' || drop.phase === 'live') map[drop.productId] = drop;
        }
        setDropMap(map);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const filtered =
    categoryFilter === 'all' ? products : products.filter((p) => p.category === categoryFilter);

  return (
    <section className="py-12">
      <div className="container-custom">
        <div className="flex flex-col lg:flex-row justify-between items-end gap-4 mb-8">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-1">{t.grid.kicker}</p>
            <h2 className="font-display text-5xl tracking-wide leading-none">{t.grid.title}</h2>
            <p className="text-gray-500 text-sm mt-2">{t.grid.sub}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border-2 border-black transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark ${
                  categoryFilter === cat ? 'bg-celeste text-black' : 'bg-white text-black hover:bg-black hover:text-white'
                }`}
              >
                {cat === 'all' ? t.grid.all : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} lang={lang} t={t} drop={dropMap[product.id] || null} />
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <p className="text-gray-500">{t.grid.empty}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
