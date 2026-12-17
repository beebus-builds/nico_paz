import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, ShieldAlert, ScanLine } from 'lucide-react';
import { getCertificateByCode } from '@/lib/certificates';
import { getProductById } from '@/lib/products';
import SunOfMayo from '@/components/SunOfMayo';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://nicopaz.com';

export async function generateMetadata({ params }) {
  const { lang, code } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  const cert = await getCertificateByCode(decodeURIComponent(code));
  if (!cert) return { title: dict.cert.invalidTitle };
  return {
    title: `${dict.cert.kicker} — ${cert.code}`,
    description:
      lang === 'es'
        ? `Certificado de autenticidad ${cert.code}${cert.serial ? ` · Serie ${cert.serial}` : ''} — artículo firmado por ${cert.signedBy}.`
        : `Certificate of authenticity ${cert.code}${cert.serial ? ` · Serial ${cert.serial}` : ''} — signed item by ${cert.signedBy}.`,
    robots: { index: cert.status === 'active', follow: false },
  };
}

export default async function CertificatePage({ params }) {
  const { lang, code } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.cert;

  const cert = await getCertificateByCode(decodeURIComponent(code));
  if (!cert) notFound();

  const product = await getProductById(cert.productId);
  const revoked = cert.status === 'revoked';

  return (
    <section className="pt-36 pb-20 bg-[#f5f8fb] min-h-screen">
      <div className="container-custom max-w-3xl">
        {/* ——— Certificate card ——— */}
        <div className="relative border-2 border-black bg-white shadow-[10px_10px_0_#75aadb]">
          <div className="fileteado-strip h-2.5" aria-hidden="true" />
          <div className="p-6 sm:p-10">
            <div className="flex items-start justify-between gap-4 mb-8">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">
                  <SunOfMayo className="h-5 w-5" /> {t.kicker}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl tracking-wide leading-none">
                  {cert.code}
                </h1>
              </div>
              {revoked ? (
                <span className="shrink-0 inline-flex items-center gap-2 border-2 border-red-600 bg-red-50 text-red-700 px-3 py-2 text-[11px] font-black uppercase tracking-wider">
                  <ShieldAlert size={16} /> {t.revoked}
                </span>
              ) : (
                <span className="shrink-0 inline-flex items-center gap-2 border-2 border-black bg-green-600 text-white px-3 py-2 text-[11px] font-black uppercase tracking-wider shadow-[3px_3px_0_rgba(0,0,0,0.85)]">
                  <BadgeCheck size={16} /> {t.verified}
                </span>
              )}
            </div>

            {revoked && (
              <p className="mb-8 border-2 border-red-200 bg-red-50 text-red-700 text-sm p-4 leading-relaxed">
                {t.revokedText}
              </p>
            )}

            <div className="grid sm:grid-cols-[1fr_200px] gap-8 items-start">
              <dl className="space-y-4">
                {product && (
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{t.product}</dt>
                    <dd className="font-bold">
                      <Link href={`/${lang}/product/${product.id}`} className="underline decoration-celeste decoration-2 underline-offset-4 hover:text-celeste-dark">
                        {product.title}
                      </Link>
                    </dd>
                  </div>
                )}
                {cert.serial && (
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{t.serial}</dt>
                    <dd className="font-mono font-bold text-lg tracking-wider">{cert.serial}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{t.signedBy}</dt>
                  <dd className="font-display text-2xl tracking-wide">{cert.signedBy}</dd>
                </div>
                {cert.event && (
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{t.event}</dt>
                    <dd className="text-sm text-gray-700">{cert.event}</dd>
                  </div>
                )}
                {cert.eventDate && (
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{t.eventDate}</dt>
                    <dd className="text-sm text-gray-700">{cert.eventDate}</dd>
                  </div>
                )}
                {cert.note && (
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{t.note}</dt>
                    <dd className="text-sm text-gray-600 leading-relaxed">{cert.note}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-0.5">{t.issued}</dt>
                  <dd className="text-sm text-gray-700">
                    {new Date(cert.createdAt).toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </dd>
                </div>
              </dl>

              <div className="text-center sm:sticky sm:top-24">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/certificates/qr/${encodeURIComponent(cert.code)}`}
                  alt={`${t.scanHint} — ${cert.code}`}
                  width={200}
                  height={200}
                  className="mx-auto w-[180px] h-[180px] border-2 border-black"
                />
                <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-gray-500">
                  <ScanLine size={13} /> {t.scanHint}
                </p>
              </div>
            </div>
          </div>
          <div className="flag-bands h-3" aria-hidden="true" />
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {product && (
            <Link href={`/${lang}/product/${product.id}`} className="btn-primary inline-flex items-center">
              {t.viewProduct}
            </Link>
          )}
          <Link href={`/${lang}/shop`} className="btn-outline inline-flex items-center border-2 border-black px-6 py-3 text-sm font-bold uppercase tracking-wider hover:bg-black hover:text-white transition-colors">
            {t.backToShop}
          </Link>
        </div>

        <p className="mt-6 text-[11px] text-gray-400">
          {SITE_URL.replace('https://', '')} · {t.kicker} · {cert.code}
        </p>
      </div>
    </section>
  );
}