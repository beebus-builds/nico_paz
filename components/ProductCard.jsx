'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import DropCardOverlay from './DropCardOverlay';

export default function ProductCard({ product, lang, t, drop = null }) {
  const { addToCart } = useCart();
  const href = `/${lang}/product/${product.id}`;

  return (
    <article className="group relative card-hover border-2 border-black/80 bg-white overflow-hidden">
      <div className="relative h-64 overflow-hidden">
        <Link
          href={href}
          aria-label={`${t.card.view} ${product.title}`}
          className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-celeste-dark"
        >
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        {product.featured && (
          <span className="absolute top-3 left-3 flex h-6 items-center bg-sol border border-black px-2 text-[10px] text-black font-black tracking-wider uppercase">
            {t.card.featured}
          </span>
        )}
        <button
          onClick={() => addToCart(product, 1)}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 flex h-10 items-center justify-center bg-celeste border-2 border-black px-4 text-[11px] text-black font-black tracking-wider uppercase opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 transition-opacity hover:bg-sol"
          aria-label={`${t.card.add} ${product.title}`}
        >
          <Plus size={14} className="mr-1" strokeWidth={3} /> {t.card.add}
        </button>
        {drop && <DropCardOverlay drop={drop} lang={lang} t={t.drops} />}
      </div>
      <div className="p-4">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500">{product.category}</span>
          <span className="text-xs font-bold text-black">{product.subtitle}</span>
        </div>
        <h3 className="text-sm font-semibold text-black leading-tight mb-1">
          <Link
            href={href}
            className="group-hover:underline underline-offset-4 decoration-celeste decoration-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark"
          >
            {product.title}
          </Link>
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="text-base font-bold">$ {product.price.toFixed(2)}</span>
        </div>
      </div>
    </article>
  );
}
