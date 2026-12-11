import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import StoryTimeline from '@/components/StoryTimeline';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.pages.story.metaTitle,
    description: dict.pages.story.metaDesc,
    alternates: {
      canonical: `/${lang}/story`,
      languages: { en: '/en/story', es: '/es/story', 'x-default': '/es/story' },
    },
  };
}

export default async function StoryPage({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.home.historia;

  return (
    <>
      <PageHeader kicker={t.kicker} titleA={t.titleA} titleB={t.titleB} intro={t.intro} />
      <section className="py-16 bg-white">
        <div className="container-custom">
          <StoryTimeline timeline={t.timeline} />

          <div className="mt-16 grid md:grid-cols-[1fr_320px] gap-8 border-2 border-black bg-celeste-light/25 shadow-[8px_8px_0_#75aadb] p-6 sm:p-10">
            <div>
              <h2 className="font-display text-4xl tracking-wide mb-4">{dict.home.quick.title}</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                <strong>{dict.home.quick.leadBold}</strong> {dict.home.quick.leadRest}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href={`/${lang}/shop`} className="btn-primary inline-flex items-center gap-2">
                  {dict.home.hero.shopNow} <ArrowRight size={16} />
                </Link>
                <Link href={`/${lang}/culture`} className="btn-dark-outline inline-flex items-center">
                  {dict.home.cultura.kicker}
                </Link>
              </div>
            </div>
            <dl className="space-y-3 text-sm self-start">
              {dict.home.quick.facts.map(([term, def]) => (
                <div key={term} className="flex justify-between gap-4 border-b border-black/10 pb-2">
                  <dt className="font-bold text-gray-500">{term}</dt>
                  <dd className="font-semibold text-right">{def}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
