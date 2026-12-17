'use client';

import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import { ShoppingBag, CreditCard, Truck } from 'lucide-react';
import { useParams } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { formatPersonalization } from '@/lib/personalization';
import LoyaltyCheck from '@/components/LoyaltyCheck';
import ReferralCard from '@/components/ReferralCard';

const lineKeyOf = (i) => i.lineKey || i.id;

export default function Cart() {
  const { lang: langParam } = useParams();
  const lang = langParam === 'en' ? 'en' : 'es';
  const t = getDictionary(lang).cart;
  const tl = getDictionary(lang).loyalty;
  const tr = getDictionary(lang).referrals;
  const { items, subtotal, itemCount, removeFromCart, setQuantity, clearCart } = useCart();

  return (
    <section className="pt-32 pb-12">
      <div className="container-custom">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tighter mb-1">{t.title}</h2>
            <p className="text-gray-500 text-sm uppercase tracking-wider">
              {itemCount} {t.itemsInCart}
            </p>
          </div>
          {itemCount > 0 && (
            <button
              onClick={clearCart}
              className="text-sm font-bold text-red-600 hover:text-red-800 transition-colors"
            >
              {t.clear}
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="text-center py-20 border border-black/10 rounded-none">
            <ShoppingBag size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-bold mb-2">{t.emptyTitle}</h3>
            <p className="text-gray-500 text-sm mb-6">{t.emptyText}</p>
            <Link href={`/${lang}/shop`} className="btn-primary inline-block text-center">{t.startShopping}</Link>
          </div>
        ) : (
          <>
            <div className="grid lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3 space-y-6">
                {items.map((item) => (
                  <div key={lineKeyOf(item)} className="flex gap-6 items-start border-b border-black/10 pb-6">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-24 h-24 object-cover border border-black/10 shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-baseline mb-2">
                        <h4 className="text-sm font-bold">
                          {item.title}
                          {item.bundlePercent > 0 && (
                            <span className="ml-2 align-middle border border-black bg-sol px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider">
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
                      <div className="flex items-center gap-4 max-w-xs mt-3">
                        <div className="flex items-center border border-black/30">
                          <button
                            onClick={() => setQuantity(lineKeyOf(item), Math.max(1, item.quantity - 1))}
                            className="w-8 h-8 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                          >
                            –
                          </button>
                          <span className="w-8 text-center text-xs font-medium border-x border-black/30">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => setQuantity(lineKeyOf(item), item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(lineKeyOf(item))}
                          className="ml-2 text-xs text-red-600 hover:text-red-800 underline decoration-red-200 decoration-1 underline-offset-2"
                        >
                          {t.remove}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-1 space-y-6">
              <div className="bg-black/5 p-6 rounded-none border border-black/10 sticky top-24">
                <h3 className="text-lg font-bold mb-6">{t.summary}</h3>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{t.subtotal} ({itemCount})</span>
                    <span className="font-bold">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">{t.shipping}</span>
                    <span className="font-bold">{t.free}</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-black/20 pt-2">
                    <span className="text-gray-600">{t.total}</span>
                    <span className="font-bold text-lg">${subtotal.toFixed(2)}</span>
                  </div>
                </div>
                <Link href="/checkout" className="w-full py-4 btn-primary text-center block">{t.checkout}</Link>
                <p className="mt-4 text-xs text-gray-500 text-center">
                  <CreditCard size={14} className="mr-1" /> {t.secureNote}
                </p>
                <p className="text-xs text-gray-500 text-center">
                  <Truck size={14} className="mr-1" /> {t.shipNote}
                </p>
              </div>
              <LoyaltyCheck lang={lang} t={tl} />
              <ReferralCard lang={lang} t={tr} />
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
