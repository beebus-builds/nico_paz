'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { CreditCard, Mail, Home } from 'lucide-react';
import { useParams } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';

export default function Checkout() {
  const { lang: langParam } = useParams();
  const lang = langParam === 'en' ? 'en' : 'es';
  const t = getDictionary(lang).checkout;
  const { items, subtotal, clearCart, cartId } = useCart();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    zip: '',
    phone: '',
  });

  if (items.length === 0 && step !== 3) {
    return (
      <section className="pt-32 pb-12">
        <div className="container-custom text-center py-20">
          <h2 className="text-3xl font-bold tracking-tighter mb-4">{t.emptyTitle}</h2>
          <Link href={`/${lang}/shop`} className="btn-primary inline-block">{t.backToShop}</Link>
        </div>
      </section>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    const order = {
      items,
      customer: {
        ...form,
        total: subtotal,
      },
      total: subtotal,
      cartId,
    };
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
      if (!res.ok) throw new Error('Order failed');
      clearCart();
      setStep(3);
    } catch (err) {
      alert(t.failed);
    }
  };

  const progressLabels = ['Details', 'Payment', 'Confirmed'];

  return (
    <section className="pt-32 pb-12">
      <div className="container-custom">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold tracking-tighter">{t.title}</h2>
          <div className="flex gap-1">
            {[1, 2, 3].map((n) => (
              <div key={n} className="w-8 h-8 rounded-none flex items-center justify-center text-xs font-bold border transition-colors ${
                step >= n ? 'bg-black text-white border-black' : 'bg-white text-gray-400 border-gray-300'
              }">
                {n}
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            {step === 1 && (
              <div className="bg-black/5 p-6 rounded-none border border-black/10">
                <h3 className="text-lg font-bold mb-6">{t.shippingTitle}</h3>
                <form onSubmit={handleDetailsSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.name}</label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.email}</label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="john@example.com"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.address}</label>
                    <input
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="123 Main Street"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.city}</label>
                      <input
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.zip}</label>
                      <input
                        name="zip"
                        value={form.zip}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.phone}</label>
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="+1 234 567 8900"
                    />
                  </div>
                  <button type="submit" className="w-full py-4 btn-primary">
                    {t.toPayment}
                  </button>
                </form>
              </div>
            )}
            {step === 2 && (
              <div className="bg-black/5 p-6 rounded-none border border-black/10">
                <h3 className="text-lg font-bold mb-6">{t.paymentTitle}</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.cardNumber}</label>
                    <input
                      type="text"
                      value=""
                      className="input-field"
                      placeholder="•••• •••• •••• ••••"
                      disabled
                    />
                    <p className="text-xs text-gray-500 mt-1">{t.demoNote}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.expiry}</label>
                      <input type="text" className="input-field" placeholder="MM/YY" disabled />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{t.cvc}</label>
                      <input type="text" className="input-field" placeholder="•••" disabled />
                    </div>
                  </div>
                  <button
                    onClick={handlePlaceOrder}
                    className="w-full py-4 btn-primary"
                  >
                    {t.placeOrder} — $ {subtotal.toFixed(2)}
                  </button>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="bg-black/5 p-6 rounded-none border border-black/10 text-center py-20">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4 text-green-700 font-bold text-2xl">
                  ✓
                </div>
                <h3 className="text-2xl font-bold mb-2">{t.confirmedTitle}</h3>
                <p className="text-gray-600 mb-6">{t.confirmedText}</p>
                <Link href={`/${lang}`} className="btn-primary inline-block">{t.backHome}</Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-black/5 p-6 rounded-none border border-black/10">
            <h3 className="text-lg font-bold mb-6">{t.summaryTitle}</h3>
            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-start text-sm">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between text-sm border-t border-black/20 pt-4">
                <span className="text-gray-600">{t.total}</span>
                <span className="font-bold text-lg">${subtotal.toFixed(2)}</span>
              </div>
            </div>
            <div className="space-y-3 text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <CreditCard size={14} className="text-gray-400" />
                <span>{t.secureNote}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-gray-400" />
                <span>{t.emailNote}</span>
              </div>
              <div className="flex items-center gap-2">
                <Home size={14} className="text-gray-400" />
                <span>{t.trackNote}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
