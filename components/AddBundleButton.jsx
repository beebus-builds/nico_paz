'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PackagePlus, CheckCircle2, Loader2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function AddBundleButton({ bundle, lang, t }) {
  const { reloadCart } = useCart();
  const [status, setStatus] = useState('idle'); // idle | adding | added

  const add = async () => {
    setStatus('adding');
    try {
      const res = await fetch('/api/cart/add-bundle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartId: localStorage.getItem('cart_id'), bundleId: bundle.id }),
      });
      if (!res.ok) throw new Error();
      await reloadCart();
      setStatus('added');
    } catch {
      setStatus('idle');
    }
  };

  if (status === 'added') {
    return (
      <div className="space-y-3">
        <p className="inline-flex items-center gap-2 border-2 border-black bg-green-50 px-4 py-3 text-sm font-bold text-green-800">
          <CheckCircle2 size={17} /> {t.added}
        </p>
        <div>
          <Link href={`/${lang}/cart`} className="btn-primary inline-block text-sm">{t.viewCart}</Link>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={add}
      disabled={status === 'adding'}
      className="w-full py-4 btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-60"
    >
      {status === 'adding' ? <Loader2 size={17} className="animate-spin" /> : <PackagePlus size={17} />}
      {t.addBundle} — ${bundle.bundlePrice.toFixed(2)}
    </button>
  );
}