'use client';

import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function AddToCartButton({ product }) {
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);

  return (
    <>
      <div className="flex items-center gap-4 mb-6">
        <label className="text-sm font-medium text-gray-700" htmlFor="qty-input">Cantidad · Quantity</label>
        <div className="flex items-center border border-black/30">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="w-10 h-10 flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors"
            aria-label="Disminuir cantidad"
          >
            –
          </button>
          <input
            id="qty-input"
            type="number"
            value={qty}
            onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-12 h-10 text-center border-x border-black/30 text-black font-medium outline-none"
            min="1"
            max={product.stock}
          />
          <button
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            className="w-10 h-10 flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors"
            aria-label="Aumentar cantidad"
          >
            +
          </button>
        </div>
      </div>

      <button
        onClick={() => addToCart(product, qty)}
        disabled={product.stock === 0}
        className={`w-full py-4 font-bold tracking-wider uppercase text-[11px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
          product.stock === 0
            ? 'bg-gray-200 text-gray-500 border border-gray-300'
            : 'bg-black text-white border border-black hover:bg-celeste hover:text-black'
        }`}
      >
        {product.stock === 0 ? (
          'Sin Stock · Out of Stock'
        ) : (
          <>
            <ShoppingBag size={18} className="mr-2 inline" /> Agregar al Carrito · Add to Cart
          </>
        )}
      </button>
    </>
  );
}
