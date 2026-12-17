'use client';

import { useState } from 'react';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import {
  sanitizePersonalization,
  personalizedPrice,
  formatPersonalization,
  PERSONALIZATION_PRICE,
} from '@/lib/personalization';

export default function AddToCartButton({ product, labels }) {
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [pName, setPName] = useState('');
  const [pNumber, setPNumber] = useState('');

  const personalizable = product.personalizable === true;
  const personalization = personalizable ? sanitizePersonalization({ name: pName, number: pNumber }) : null;
  const nameTouched = pName.trim().length > 0;
  const needsName = personalizable && !personalization;
  const unitPrice = personalizedPrice(product, personalization);
  const disabled = product.stock === 0 || needsName;

  return (
    <>
      <div className="flex items-center gap-4 mb-6">
        <label className="text-sm font-medium text-gray-700" htmlFor="qty-input">{labels.quantity}</label>
        <div className="flex items-center border border-black/30">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="w-10 h-10 flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors"
            aria-label={labels.decrease}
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
            aria-label={labels.increase}
          >
            +
          </button>
        </div>
      </div>

      {personalizable && (
        <div className="mb-6 border-2 border-black bg-celeste-light/20 p-4">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-celeste-deep mb-1">
            <Sparkles size={15} aria-hidden="true" /> {labels.personalizeTitle}
          </p>
          <p className="text-xs text-gray-600 mb-3">{labels.personalizeSub}</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label htmlFor="pers-name" className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                {labels.nameLabel}
              </label>
              <input
                id="pers-name"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                maxLength={12}
                className="input-field uppercase"
                placeholder={labels.namePlaceholder}
              />
            </div>
            <div>
              <label htmlFor="pers-number" className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                {labels.numberLabel}
              </label>
              <input
                id="pers-number"
                value={pNumber}
                onChange={(e) => setPNumber(e.target.value.replace(/\D/g, '').slice(0, 2))}
                inputMode="numeric"
                className="input-field"
                placeholder={labels.numberPlaceholder}
              />
            </div>
          </div>
          {personalization && (
            <p className="mt-3 text-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mr-2">{labels.previewLabel}</span>
              <span className="font-display text-2xl tracking-widest text-celeste-dark align-middle">
                {formatPersonalization(personalization)}
              </span>
            </p>
          )}
          {needsName && nameTouched && (
            <p className="mt-2 text-xs font-semibold text-red-600">{labels.nameInvalid}</p>
          )}
          <p className="mt-2 text-[11px] text-gray-500">
            {labels.priceNote.replace('{price}', PERSONALIZATION_PRICE.toFixed(2))}
          </p>
        </div>
      )}

      {needsName && !nameTouched && (
        <p className="mb-3 text-xs font-semibold text-gray-500">{labels.nameRequired}</p>
      )}

      <button
        onClick={() => addToCart(product, qty, personalization)}
        disabled={disabled}
        className={`w-full py-4 font-bold tracking-wider uppercase text-[11px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
          disabled
            ? 'bg-gray-200 text-gray-500 border border-gray-300'
            : 'bg-black text-white border border-black hover:bg-celeste hover:text-black'
        }`}
      >
        {product.stock === 0 ? (
          labels.outOfStock
        ) : (
          <>
            <ShoppingBag size={18} className="mr-2 inline" /> {labels.addToCart} — $ {(unitPrice * qty).toFixed(2)}
          </>
        )}
      </button>
    </>
  );
}