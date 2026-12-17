'use client';

import { useEffect } from 'react';

// Invisible component mounted in the layout: captures ?ref=CODE from any
// referral link and remembers it (localStorage) for lead capture + checkout.
export default function ReferralAttribution() {
  useEffect(() => {
    try {
      const ref = new URLSearchParams(window.location.search).get('ref');
      if (ref && /^[A-Za-z0-9]{4,16}$/.test(ref)) {
        localStorage.setItem('np_ref', ref.toUpperCase());
      }
    } catch {
      // Storage blocked — attribution is best-effort.
    }
  }, []);
  return null;
}