import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import FaqAccordion from '@/components/FaqAccordion';
import SourcesSection from '@/components/SourcesSection';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.pages.faq.metaTitle,
    description: dict.pages.faq.metaDesc,
    alternates: {
      canonical: `/${lang}/faq`,
      languages: { en: '/en/faq', es: '/es/faq', 'x-default': '/es/faq' },
    },
  };
}

export default async function FaqPage({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.home.faq;

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <PageHeader kicker={t.kicker} titleA={t.titleA} titleB={t.titleB} intro={dict.pages.faq.metaDesc} />
      <section className="py-16 bg-[#f5f8fb]" aria-labelledby="faq-title">
        <div className="container-custom max-w-4xl">
          <h2 id="faq-title" className="sr-only">
            {t.titleA} Nico Paz {t.titleB}
          </h2>
          <FaqAccordion items={t.items} />
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={`/${lang}/shop`} className="btn-primary inline-flex items-center gap-2">
              {dict.home.hero.shopNow} <ArrowRight size={15} />
            </Link>
            <Link href={`/${lang}/story`} className="btn-dark-outline inline-flex items-center">
              {dict.home.historia.kicker}
            </Link>
          </div>
        </div>
      </section>
      <SourcesSection sources={dict.home.sources} lang={lang} />
    </>
  );
}
