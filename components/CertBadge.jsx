'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck } from 'lucide-react';

// Product pages are statically generated, so the certificate badge is fetched
// client-side — it appears as soon as the team issues a certificate, no rebuild.
export default function CertBadge({ productId, lang, t }) {
  const [cert, setCert] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/certificates/product/${encodeURIComponent(productId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => alive && setCert(data?.code ? data : null))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [productId]);

  if (!cert) return null;

  return (
    <Link
      href={`/${lang}/cert/${cert.code}`}
      className="mb-6 inline-flex w-fit items-center gap-2 border-2 border-black bg-green-600 px-3 py-2 text-[11px] font-black uppercase tracking-wider text-white shadow-[4px_4px_0_rgba(0,0,0,0.85)] hover:bg-green-700 transition-colors"
    >
      <BadgeCheck size={16} aria-hidden="true" />
      {t.certBadge}
      {cert.serial && <span className="font-mono normal-case tracking-normal">· {cert.serial}</span>}
    </Link>
  );
}