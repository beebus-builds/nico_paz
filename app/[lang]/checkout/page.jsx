'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { CreditCard, Mail, Home, MapPin, LocateFixed, Loader2, CheckCircle2, Ticket, Gift } from 'lucide-react';
import { useParams } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { formatPersonalization } from '@/lib/personalization';
import LoyaltyEarned from '@/components/LoyaltyEarned';

export default function Checkout() {
  const { lang: langParam } = useParams();
  const lang = langParam === 'en' ? 'en' : 'es';
  const dict = getDictionary(lang);
  const t = dict.checkout;
  const mt = dict.match;
  const { items, subtotal, clearCart, cartId } = useCart();
  const [step, setStep] = useState(1);
  const [activeMatch, setActiveMatch] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [giftInput, setGiftInput] = useState('');
  const [appliedGift, setAppliedGift] = useState(null);
  const [giftError, setGiftError] = useState(false);
  const [locStatus, setLocStatus] = useState('idle'); // idle | locating | found | error
  const [coords, setCoords] = useState(null);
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

  // Matchday discount: the code is only valid while its match is in the
  // matchday window (kickoff → +2.5h), checked live against the fixtures API.
  useEffect(() => {
    let alive = true;
    fetch('/api/matches')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!alive || !Array.isArray(data)) return;
        const now = Date.now();
        const live = data.find((m) => {
          const k = new Date(m.kickoff).getTime();
          return Number.isFinite(k) && now >= k && now <= k + 2.5 * 60 * 60 * 1000 && m.discountCode && m.discountPercent > 0;
        });
        if (live) setActiveMatch(live);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const applyCoupon = () => {
    setCouponError(false);
    const code = couponInput.trim().toUpperCase();
    if (!code || !activeMatch) return;
    if (code === activeMatch.discountCode.toUpperCase()) {
      setAppliedCoupon({ code: activeMatch.discountCode, percent: activeMatch.discountPercent });
      setCouponInput('');
    } else {
      setCouponError(true);
    }
  };

  const applyGift = async () => {
    setGiftError(false);
    const code = giftInput.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await fetch(`/api/gift-cards/validate?code=${encodeURIComponent(code)}`);
      if (!res.ok) {
        setGiftError(true);
        return;
      }
      const data = await res.json();
      setAppliedGift({ code: data.code, balance: data.balance });
      setGiftInput('');
    } catch {
      setGiftError(true);
    }
  };

  const discount = appliedCoupon ? (subtotal * appliedCoupon.percent) / 100 : 0;
  const giftDiscount = appliedGift ? Math.min(appliedGift.balance, Math.max(0, subtotal - discount)) : 0;
  const total = Math.max(0, subtotal - discount - giftDiscount);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('error');
      return;
    }
    setLocStatus('locating');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setCoords({ latitude, longitude, accuracy });
        setLocStatus('found');
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=${lang}`
          );
          const data = await res.json();
          const a = data.address || {};
          const street = [a.road, a.house_number].filter(Boolean).join(' ');
          setForm((prev) => ({
            ...prev,
            address: street || data.display_name?.split(',').slice(0, 2).join(', ') || prev.address,
            city: a.city || a.town || a.village || a.state || prev.city,
            zip: a.postcode || prev.zip,
          }));
        } catch {
          // Reverse geocoding is best-effort — coords still saved with the order.
        }
      },
      () => setLocStatus('error'),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const handlePlaceOrder = async () => {
    let ref = null;
    try { ref = localStorage.getItem('np_ref'); } catch { /* ignore */ }
    const order = {
      items,
      customer: {
        ...form,
        ...(coords ? { location: { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy } } : {}),
        total,
        ...(appliedCoupon ? { coupon: appliedCoupon.code } : {}),
      },
      total,
      cartId,
      ...(appliedGift && giftDiscount > 0 ? { giftCard: { code: appliedGift.code, applied: giftDiscount } } : {}),
      ...(ref ? { ref } : {}),
    };
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
      if (!res.ok) throw new Error('Order failed');
      const data = await res.json().catch(() => null);
      if (data?.id) setPlacedOrder(data);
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
                  <div className="border-2 border-dashed border-celeste-dark bg-celeste-light/20 p-4">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-celeste-deep mb-3">
                      <MapPin size={15} /> {t.locationTitle}
                    </p>
                    <button
                      type="button"
                      onClick={handleUseLocation}
                      disabled={locStatus === 'locating'}
                      className="inline-flex items-center gap-2 border-2 border-black bg-white px-4 py-2.5 text-xs font-black uppercase tracking-wider hover:bg-celeste transition-colors disabled:opacity-60"
                    >
                      {locStatus === 'locating' ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
                      {locStatus === 'locating' ? t.locating : t.useMyLocation}
                    </button>
                    {locStatus === 'found' && coords && (
                      <p className="mt-3 inline-flex items-center gap-2 font-semibold text-celeste-deep">
                        <CheckCircle2 size={17} /> {t.locationFound} · {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)} (±{Math.round(coords.accuracy)}m)
                      </p>
                    )}
                    {locStatus === 'error' && (
                      <p className="mt-3 text-sm font-semibold text-red-600">{t.locationError}</p>
                    )}
                    {coords && (
                      <iframe
                        title="Delivery location map"
                        src={`https://maps.google.com/maps?q=${coords.latitude},${coords.longitude}&z=16&output=embed`}
                        className="mt-3 w-full h-56 border-2 border-black"
                        loading="lazy"
                      />
                    )}
                    <p className="mt-2 text-[11px] text-gray-500">{t.locationHint}</p>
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
                    {t.placeOrder} — $ {total.toFixed(2)}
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
                <p className="text-gray-600 mb-4">{t.confirmedText}</p>
                {placedOrder?.id && (
                  <div className="mb-6 inline-block border-2 border-black bg-white px-5 py-3 shadow-[4px_4px_0_#75aadb]">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">{t.orderIdLabel}</p>
                    <p className="font-mono font-bold text-xl">#{placedOrder.id.slice(0, 8)}</p>
                    <p className="text-[11px] text-gray-500 mt-1 max-w-xs">{t.orderIdHint}</p>
                    <Link
                      href={`/${lang}/track?order=${placedOrder.id.slice(0, 8)}`}
                      className="mt-2 inline-block text-[11px] font-black uppercase tracking-wider text-celeste-dark underline underline-offset-4 hover:text-black"
                    >
                      {dict.track.confirmationLink} →
                    </Link>
                  </div>
                )}
                <div className="mb-6">
                  <LoyaltyEarned email={form.email} lang={lang} t={dict.loyalty} />
                </div>
                <div>
                  <Link href={`/${lang}`} className="btn-primary inline-block">{t.backHome}</Link>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-black/5 p-6 rounded-none border border-black/10">
            <h3 className="text-lg font-bold mb-6">{t.summaryTitle}</h3>
            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div key={item.lineKey || item.id} className="flex justify-between items-start text-sm">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    {item.personalization && (
                      <p className="text-xs font-black tracking-widest text-celeste-dark uppercase">
                        {formatPersonalization(item.personalization)}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              {appliedCoupon && (
                <div className="flex justify-between items-center text-sm text-green-700 font-semibold">
                  <span>{mt.discountLine} ({appliedCoupon.percent}%)</span>
                  <span className="flex items-center gap-2">
                    −${discount.toFixed(2)}
                    <button type="button" onClick={() => setAppliedCoupon(null)} className="text-[10px] uppercase font-black tracking-wider text-gray-400 hover:text-red-600 underline underline-offset-2">
                      {mt.couponRemove}
                    </button>
                  </span>
                </div>
              )}
              {appliedGift && (
                <div className="flex justify-between items-center text-sm text-green-700 font-semibold">
                  <span>
                    {t.giftCardLine} ({appliedGift.code})
                    <span className="block text-[10px] text-gray-400 font-normal">{t.giftCardBalance.replace('{left}', `$${appliedGift.balance.toFixed(2)}`)}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    −${giftDiscount.toFixed(2)}
                    <button type="button" onClick={() => setAppliedGift(null)} className="text-[10px] uppercase font-black tracking-wider text-gray-400 hover:text-red-600 underline underline-offset-2">
                      {t.giftCardRemove}
                    </button>
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm border-t border-black/20 pt-4">
                <span className="text-gray-600">{t.total}</span>
                <span className="font-bold text-lg">${total.toFixed(2)}</span>
              </div>
            </div>

            {activeMatch && !appliedCoupon && (
              <div className="mb-6 border-2 border-dashed border-black/30 bg-sol/10 p-4">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-600 mb-2" htmlFor="matchday-coupon">
                  <Ticket size={15} className="text-celeste-dark" /> {mt.couponLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="matchday-coupon"
                    value={couponInput}
                    onChange={(e) => { setCouponInput(e.target.value); setCouponError(false); }}
                    className="input-field uppercase"
                    placeholder={mt.couponPlaceholder}
                  />
                  <button type="button" onClick={applyCoupon} className="shrink-0 border-2 border-black bg-white px-4 text-xs font-black uppercase tracking-wider hover:bg-celeste transition-colors">
                    {mt.couponApply}
                  </button>
                </div>
                {couponError && <p className="mt-2 text-xs font-semibold text-red-600">{mt.couponInvalid}</p>}
              </div>
            )}

            {!appliedGift && (
              <div className="mb-6 border-2 border-dashed border-black/30 bg-celeste-light/10 p-4">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-600 mb-2" htmlFor="giftcard-input">
                  <Gift size={15} className="text-celeste-dark" /> {t.giftCardLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="giftcard-input"
                    value={giftInput}
                    onChange={(e) => { setGiftInput(e.target.value); setGiftError(false); }}
                    className="input-field uppercase"
                    placeholder={t.giftCardPh}
                  />
                  <button type="button" onClick={applyGift} className="shrink-0 border-2 border-black bg-white px-4 text-xs font-black uppercase tracking-wider hover:bg-celeste transition-colors">
                    {t.giftCardApply}
                  </button>
                </div>
                {giftError && <p className="mt-2 text-xs font-semibold text-red-600">{t.giftCardInvalid}</p>}
              </div>
            )}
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
