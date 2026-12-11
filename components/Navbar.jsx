'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart, Menu, X, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import SunOfMayo from './SunOfMayo';

const LINKS = [
  { to: '/', es: 'Tienda', en: 'Shop' },
  { to: '/#historia', es: 'Historia', en: 'Story' },
  { to: '/#cultura', es: 'Cultura', en: 'Culture' },
  { to: '/cart', es: 'Carrito', en: 'Cart' },
  { to: '/admin', es: 'Admin', en: 'Admin' },
];

export default function Navbar() {
  const { itemCount, subtotal } = useCart();
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b-2 border-black">
        <div className="flag-bands h-2.5" aria-hidden="true" />
        <div className="container-custom flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Nico Paz — Inicio">
            <SunOfMayo className="h-9 w-9 shrink-0" />
            <span className="font-display text-[26px] leading-none tracking-wide pt-1">NICO PAZ</span>
            <span className="hidden text-[10px] uppercase tracking-widest text-celeste-dark font-bold sm:inline">
              Tienda Oficial · ARG
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-7">
            {LINKS.map((link) => (
              <Link
                key={link.es}
                href={link.to}
                className="group text-center leading-tight hover:text-celeste-dark transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark"
                aria-label={`${link.es} — ${link.en}`}
              >
                <span className="block font-display text-lg tracking-wide group-hover:underline underline-offset-4 decoration-sol decoration-2">
                  {link.es}
                </span>
                <span className="block text-[9px] uppercase tracking-[0.18em] text-gray-400">{link.en}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="relative flex items-center gap-2 h-10 px-3 border-2 border-black bg-celeste text-black hover:bg-black hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark"
              aria-label={`Carrito · Cart — ${itemCount} items`}
            >
              <ShoppingCart size={19} />
              <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider">Carrito</span>
              {itemCount > 0 && (
                <span className="absolute -top-2.5 -right-2.5 flex h-6 min-w-6 px-1 items-center justify-center rounded-full bg-sol text-[11px] text-black font-black border border-black">
                  {itemCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setOpen(true)}
              className="md:hidden text-black p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark"
              aria-label="Abrir menú · Open menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </nav>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="h-full w-72 bg-white flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flag-bands h-2.5" aria-hidden="true" />
            <div className="p-5 border-b-2 border-black flex justify-between items-center">
              <span className="flex items-center gap-2 font-display text-2xl tracking-wide pt-1">
                <SunOfMayo className="h-8 w-8" /> NICO PAZ
              </span>
              <button
                onClick={() => setOpen(false)}
                className="text-black p-1"
                aria-label="Cerrar menú · Close menu"
              >
                <X size={22} />
              </button>
            </div>
            <nav className="p-5 space-y-1" aria-label="Menú principal">
              {LINKS.map((link) => (
                <Link
                  key={link.es}
                  href={link.to}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-3 border-b border-black/10 hover:text-celeste-dark transition-colors"
                >
                  <span className="font-display text-2xl tracking-wide">{link.es}</span>
                  <span className="text-[10px] uppercase tracking-widest text-gray-400">{link.en}</span>
                </Link>
              ))}
            </nav>
            <div className="mt-auto p-5 border-t-2 border-black bg-celeste-light/30">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-celeste-deep mb-1">Subtotal</div>
              <div className="text-2xl font-black">${subtotal.toFixed(2)}</div>
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="mt-4 block w-full btn-primary text-center"
              >
                Finalizar Compra
              </Link>
              <p className="mt-2 text-center text-[11px] uppercase tracking-widest text-gray-500">Checkout</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
