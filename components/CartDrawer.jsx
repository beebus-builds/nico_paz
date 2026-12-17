'use client';

import { useState } from 'react';
import { X, Trash2, RefreshCw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPersonalization } from '@/lib/personalization';

const lineKeyOf = (i) => i.lineKey || i.id;

export default function CartDrawer({ isOpen, onClose }) {
  const { items, subtotal, itemCount, removeFromCart, setQuantity, clearCart } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed top-0 right-0 h-full w-full sm:w-96 bg-white transform transition-transform duration-300 translate-x-full sm:translate-x-0 shadow-2xl flex flex-col">
        <div className="p-6 border-b border-black/10 flex justify-between items-center">
          <h2 className="text-xl font-bold">Tu Carrito · Cart</h2>
          <button onClick={onClose} className="text-black">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-sm uppercase tracking-wider">Tu carrito está vacío · Your cart is empty</p>
              <button
                onClick={onClose}
                className="mt-4 inline-block text-sm font-bold underline decoration-black decoration-1 underline-offset-4 hover:decoration-2"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4">
                {items.map((item) => (
                  <div key={lineKeyOf(item)} className="flex gap-4 items-start">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-20 h-20 object-cover border border-black/10"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline mb-1">
                        <h4 className="text-sm font-bold">
                          {item.title}
                          {item.bundlePercent > 0 && (
                            <span className="ml-1.5 align-middle border border-black bg-sol px-1 py-0.5 text-[9px] font-black uppercase tracking-wider">
                              −{item.bundlePercent}%
                            </span>
                          )}
                        </h4>
                        <span className="text-sm font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                      <p className="text-xs text-gray-500">{item.subtitle}</p>
                      {item.personalization && (
                        <p className="text-xs font-black tracking-widest text-celeste-dark uppercase">
                          {formatPersonalization(item.personalization)}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-3">
                        <button
                          onClick={() => setQuantity(lineKeyOf(item), Math.max(1, item.quantity - 1))}
                          className="w-8 h-8 border border-black/30 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                        >
                          <RefreshCw size={12} rotate={180} />
                        </button>
                        <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                        <button
                          onClick={() => setQuantity(lineKeyOf(item), item.quantity + 1)}
                          className="w-8 h-8 border border-black/30 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                        >
                          <RefreshCw size={12} />
                        </button>
                        <button
                          onClick={() => removeFromCart(lineKeyOf(item))}
                          className="ml-2 text-xs text-gray-500 hover:text-black underline decoration-gray-300 decoration-1 underline-offset-2"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-black/10 pt-6">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Subtotal ({itemCount} item{itemCount !== 1 ? 's' : ''})</span>
                  <span className="text-sm font-bold">${subtotal.toFixed(2)}</span>
                </div>
                <button className="w-full py-3 btn-primary text-center">Finalizar Compra · Checkout</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
