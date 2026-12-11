'use client';

import { useState } from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({ products }) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const categories = ['all', ...new Set(products.map(p => p.category))];

  const filtered =
    categoryFilter === 'all'
      ? products
      : products.filter(p => p.category === categoryFilter);

  return (
    <section className="py-12">
      <div className="container-custom">
        <div className="flex flex-col lg:flex-row justify-between items-end gap-4 mb-8">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-1">La Tienda · The Shop</p>
            <h2 className="font-display text-5xl tracking-wide leading-none">¡Vamos de Compras!</h2>
            <p className="text-gray-500 text-sm mt-2">
              Toda la colección oficial de Nico Paz — ships worldwide
            </p>
          </div>
          <div className="flex gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border-2 border-black transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark ${
                  categoryFilter === cat
                    ? 'bg-celeste text-black'
                    : 'bg-white text-black hover:bg-black hover:text-white'
                }`}
              >
                {cat === 'all' ? 'Todo · All' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <p className="text-gray-500">Che, no hay productos en esta categoría. · No products in this category yet.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
