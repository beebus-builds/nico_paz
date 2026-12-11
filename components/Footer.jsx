'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Send, MapPin } from 'lucide-react';
import SunOfMayo from './SunOfMayo';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const subscribe = (e) => {
    e.preventDefault();
    if (email.trim()) setDone(true);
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
                  Tienda Oficial · La Albiceleste
                </p>
              </div>
            </div>
            <p className="text-sm text-white/70 max-w-sm leading-relaxed">
              Ponerse la celeste y blanca no se explica, se siente.
              <span className="block text-white/50 mt-1">
                Wearing the sky blue and white can't be explained — it has to be felt.
              </span>
            </p>
            <p className="mt-4 flex items-center gap-2 text-sm text-white/70">
              <MapPin size={15} className="text-sol" /> De Argentina para el mundo · From Argentina to the world
            </p>
          </div>

          <nav aria-label="Tienda y cultura">
            <h3 className="font-display text-xl tracking-wide mb-4 text-sol-light">Explorar</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="text-white/80 hover:text-white hover:underline underline-offset-4">Tienda · Shop</Link></li>
              <li><a href="/#historia" className="text-white/80 hover:text-white hover:underline underline-offset-4">Su Historia · His Story</a></li>
              <li><a href="/#faq" className="text-white/80 hover:text-white hover:underline underline-offset-4">Preguntas · FAQ</a></li>
              <li><a href="/#cultura" className="text-white/80 hover:text-white hover:underline underline-offset-4">Cultura · Culture</a></li>
              <li><Link href="/cart" className="text-white/80 hover:text-white hover:underline underline-offset-4">Tu Carrito · Your Cart</Link></li>
            </ul>
          </nav>

          <div>
            <h3 className="font-display text-xl tracking-wide mb-4 text-sol-light">La Hinchada</h3>
            <p className="text-sm text-white/70 mb-3">
              Sumate al equipo. Get drops, restocks and signed-item alerts first.
            </p>
            {done ? (
              <p className="border border-celeste bg-white/10 px-4 py-3 text-sm font-semibold">
                ¡Gracias, crack! Ya sos parte de la hinchada.
              </p>
            ) : (
              <form onSubmit={subscribe} className="flex">
                <label htmlFor="footer-email" className="sr-only">Email</label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="w-full min-w-0 bg-white/10 border border-white/30 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-celeste"
                />
                <button
                  type="submit"
                  className="shrink-0 bg-sol text-black px-3 py-2 text-sm font-bold uppercase tracking-wider hover:bg-sol-light transition-colors"
                  aria-label="Suscribirme · Subscribe"
                >
                  <Send size={16} />
                </button>
              </form>
            )}
          </div>
        </div>

        <nav aria-label="Enlaces oficiales externos" className="mt-12 border-t border-white/15 pt-6">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-celeste-light mb-3">Enlaces oficiales · Official links</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li><a href="https://en.wikipedia.org/wiki/Nico_Paz" target="_blank" rel="noopener" className="text-white/80 hover:text-white hover:underline underline-offset-4">Nico Paz en Wikipedia</a></li>
            <li><a href="https://www.afa.com.ar/" target="_blank" rel="noopener" className="text-white/80 hover:text-white hover:underline underline-offset-4">AFA — Selección Argentina</a></li>
            <li><a href="https://www.fifa.com/" target="_blank" rel="noopener" className="text-white/80 hover:text-white hover:underline underline-offset-4">FIFA</a></li>
            <li><a href="https://www.legaseriea.it/" target="_blank" rel="noopener" className="text-white/80 hover:text-white hover:underline underline-offset-4">Serie A</a></li>
          </ul>
        </nav>

        <div className="mt-6 border-t border-white/15 pt-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Nico Paz — Tienda Oficial. Todos los derechos reservados.</p>
          <p>¡Vamos Argentina! <span className="text-celeste-light">· Vamos Paz</span></p>
        </div>
      </div>
    </footer>
  );
}
