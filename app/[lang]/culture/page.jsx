import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import CultureCards from '@/components/CultureCards';
import PhotoGallery from '@/components/PhotoGallery';
import ChantBand from '@/components/ChantBand';
import BundleCard from '@/components/BundleCard';
import { getBundles } from '@/lib/bundles';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

// Bundles are managed from the admin dashboard — keep this page fresh.
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.pages.culture.metaTitle,
    description: dict.pages.culture.metaDesc,
    alternates: {
      canonical: `/${lang}/culture`,
      languages: { en: '/en/culture', es: '/es/culture', 'x-default': '/es/culture' },
    },
  };
}

export default async function CulturePage({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.home.cultura;
  const bundles = await getBundles().catch(() => []);

  return (
    <>
      <PageHeader kicker={t.kicker} titleA={t.titleA} titleB={t.titleB} intro={t.intro} />
      <section className="py-16 bg-white">
        <div className="container-custom">
          <CultureCards cards={t.cards} />

          {bundles.length > 0 && (
            <div className="mt-14">
              <p className="text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">{dict.bundles.kicker}</p>
              <h2 className="font-display text-4xl tracking-wide mb-8">{dict.bundles.completeRitual}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {bundles.map((b) => (
                  <BundleCard key={b.id} bundle={b} lang={lang} t={dict.bundles} />
                ))}
              </div>
            </div>
          )}

          <div className="mt-14">
            <PhotoGallery
              images={[
                { src: '/images/nico-paz-spain-1.jpg', alt: t.gallery.alt1, caption: t.gallery.cap1 },
                { src: '/images/nico-paz-spain-2.jpg', alt: t.gallery.alt2, caption: t.gallery.cap2 },
              ]}
            />
          </div>

          <div className="mt-12">
            <ChantBand chant={t.chant} />
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={`/${lang}/story`} className="btn-dark-outline inline-flex items-center gap-2">
              {dict.home.historia.kicker} <ArrowRight size={15} />
            </Link>
            <Link href={`/${lang}/shop`} className="btn-primary inline-flex items-center gap-2">
              {dict.home.hero.shopNow} <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
