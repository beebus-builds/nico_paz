'use client';

import { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';

// Registers the service worker and offers the push opt-in (drops & restocks).
// The banner only appears when push is configured, permission is still
// "default", and the fan hasn't dismissed it before.

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

export default function PwaRegister({ lang, t }) {
  const [showBanner, setShowBanner] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission !== 'default') return;
    let dismissed = false;
    try { dismissed = localStorage.getItem('np_push_dismissed') === '1'; } catch { /* ignore */ }
    if (dismissed) return;

    let timer;
    (async () => {
      try {
        const res = await fetch('/api/push/vapidPublicKey');
        const data = await res.json();
        if (!data.enabled) return;
        // Only offer again if this browser isn't already subscribed.
        const reg = await navigator.serviceWorker.ready;
        const existing = await reg.pushManager.getSubscription();
        if (existing) return;
        timer = setTimeout(() => setShowBanner(true), 6000);
      } catch { /* push not available */ }
    })();
    return () => clearTimeout(timer);
  }, []);

  const enable = async () => {
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setShowBanner(false);
        return;
      }
      const res = await fetch('/api/push/vapidPublicKey');
      const { key } = await res.json();
      if (!key) return;
      const reg = await navigator.serviceWorker.ready;
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });
      const sub = subscription.toJSON();
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: sub.endpoint,
          keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
          lang,
        }),
      });
      setShowBanner(false);
    } catch {
      setShowBanner(false);
    } finally {
      setBusy(false);
    }
  };

  const dismiss = () => {
    setShowBanner(false);
    try { localStorage.setItem('np_push_dismissed', '1'); } catch { /* ignore */ }
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[55] w-[min(92vw,26rem)] border-2 border-black bg-white shadow-[6px_6px_0_#75aadb] p-4 flex items-start gap-3">
      <span className="shrink-0 flex h-10 w-10 items-center justify-center border-2 border-black bg-sol">
        <BellRing size={18} aria-hidden="true" />
      </span>
      <div className="flex-1">
        <p className="text-sm font-black leading-snug">{t.pushTitle}</p>
        <p className="text-xs text-gray-500 mt-0.5">{t.pushText}</p>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={enable}
            disabled={busy}
            className="border-2 border-black bg-celeste px-3 py-1.5 text-[11px] font-black uppercase tracking-wider hover:bg-sol transition-colors disabled:opacity-60"
          >
            {busy ? '…' : t.pushEnable}
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="border-2 border-black bg-white px-3 py-1.5 text-[11px] font-black uppercase tracking-wider hover:bg-gray-100 transition-colors"
          >
            {t.pushLater}
          </button>
        </div>
      </div>
      <button type="button" onClick={dismiss} aria-label={t.pushDismiss} className="p-1 text-gray-400 hover:text-black transition-colors">
        <X size={16} />
      </button>
    </div>
  );
}