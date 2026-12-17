'use client';

import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';

// Shown on the checkout confirmation: the fan's fresh loyalty status.
export default function LoyaltyEarned({ email, lang, t }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!email) return;
    let alive = true;
    fetch(`/api/loyalty?email=${encodeURIComponent(email)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && setData(d))
      .catch(() => {});
    return () => { alive = false; };
  }, [email]);

  if (!data?.member) return null;

  return (
    <p className="mb-6 inline-flex items-center gap-2 border-2 border-black bg-sol px-4 py-2.5 text-sm font-bold shadow-[4px_4px_0_rgba(0,0,0,0.85)]">
      <Trophy size={17} aria-hidden="true" />
      {t.earnedTitle} {t.earnedText.replace('{points}', data.points).replace('{tier}', t.tiers[data.tier])}
    </p>
  );
}