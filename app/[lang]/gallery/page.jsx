import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import PhotoGallery from '@/components/PhotoGallery';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.pages.gallery.metaTitle,
    description: dict.pages.gallery.metaDesc,
    alternates: {
      canonical: `/${lang}/gallery`,
      languages: { en: '/en/gallery', es: '/es/gallery', 'x-default': '/es/gallery' },
    },
    openGraph: {
      images: [{ url: '/images/nico-paz-hero.jpg', alt: dict.home.hero.heroAlt }],
    },
  };
}

export default async function GalleryPage({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const g = dict.pages.gallery;

  return (
    <>
      <PageHeader kicker={g.kicker} titleA={g.titleA} titleB={g.titleB} intro={g.intro} />
      <section className="py-16 bg-white">
        <div className="container-custom">
          <PhotoGallery
            images={[
              { src: '/images/nico-paz-hero.jpg', alt: dict.home.hero.heroAlt, caption: g.heroCaption },
              { src: '/images/nico-paz-spain-1.jpg', alt: dict.home.cultura.gallery.alt1, caption: dict.home.cultura.gallery.cap1 },
              { src: '/images/nico-paz-spain-2.jpg', alt: dict.home.cultura.gallery.alt2, caption: dict.home.cultura.gallery.cap2 },
            ]}
          />
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href={`/${lang}/culture`} className="btn-dark-outline inline-flex items-center gap-2">
              {dict.home.cultura.kicker} <ArrowRight size={15} />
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
