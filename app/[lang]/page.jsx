import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Coffee, Flame, Music, Trophy, ArrowRight, ExternalLink } from 'lucide-react';
import ProductGrid from '@/components/ProductGrid';
import ProductCard from '@/components/ProductCard';
import SunOfMayo from '@/components/SunOfMayo';
import { getProducts } from '@/lib/products';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

const CULTURE_ICONS = [Coffee, Flame, Music, Trophy];
const CULTURE_ACCENTS = ['bg-sol', 'bg-[#d64550]', 'bg-celeste', 'bg-[#2e9e63]'];

function Ticker({ t }) {
  const row = [...t.phrases, ...t.phrases];
  return (
    <div className="relative overflow-hidden bg-celeste border-y-2 border-black py-2.5" aria-label={t.tickerAria}>
      <div className="animate-marquee flex w-max items-center gap-8 pr-8">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8" aria-hidden={copy === 1}>
            {row.map((phrase, i) => (
              <span key={`${copy}-${i}`} className="flex items-center gap-8 whitespace-nowrap">
                <span className="font-display text-xl tracking-wider text-black">{phrase}</span>
                <SunOfMayo className="h-5 w-5 shrink-0" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function Home({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.home;
  const products = getProducts();
  const featured = products.filter((p) => p.featured);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      {/* ——— HERO ——— */}
      <section className="relative overflow-hidden bg-celeste-deep text-white">
        <div className="albiceleste-stripes absolute inset-y-0 right-0 w-1/3 opacity-25 hidden lg:block" aria-hidden="true" />
        <div className="absolute -top-10 right-[8%] hidden md:block" aria-hidden="true">
          <SunOfMayo className="h-44 w-44 opacity-90" spin />
        </div>
        <span className="font-display absolute -bottom-10 left-0 text-[26vw] leading-none text-white/5 select-none pointer-events-none" aria-hidden="true">
          PAZ 10
        </span>

        <div className="container-custom relative z-10 grid lg:grid-cols-2 gap-12 items-center px-4 sm:px-6 lg:px-8 pt-44 pb-20">
          <div>
            <span className="inline-flex items-center gap-2 bg-sol text-black px-3 py-1.5 text-[11px] font-black tracking-[0.18em] uppercase mb-6">
              <SunOfMayo className="h-4 w-4" /> {t.hero.badge}
            </span>
            <h1 className="font-display text-[26vw] sm:text-8xl xl:text-9xl leading-[0.85] tracking-wide mb-5">
              NICO<br />
              PAZ<span className="text-sol">.</span>
            </h1>
            <p className="font-display text-2xl sm:text-3xl tracking-wide text-celeste-light mb-3">{t.hero.tagline}</p>
            <p className="text-lg text-white/85 mb-4 max-w-md leading-relaxed">{t.hero.intro}</p>
            <p className="text-sm text-white/55 mb-8 max-w-md">{t.hero.introAlt}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={`/${lang}/shop`} className="btn-primary inline-flex items-center gap-2">
                {t.hero.shopNow} <ArrowRight size={16} />
              </Link>
              <a href="#historia" className="btn-outline inline-flex items-center">
                {t.hero.story}
              </a>
            </div>
            <dl className="mt-12 flex gap-10 text-white">
              {t.hero.stats.map(([value, label], i) => (
                <div key={label}>
                  <dt className={`font-display text-4xl pt-1 ${i === 0 ? 'text-sol' : ''}`}>{value}</dt>
                  <dd className="text-[10px] uppercase tracking-[0.2em] text-white/60">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden lg:block">
            <div className="fileteado-strip h-2.5 w-full" aria-hidden="true" />
            <img
              src="/images/nico-paz-hero.jpg"
              alt={t.hero.heroAlt}
              className="w-full h-[520px] object-cover object-top border-4 border-t-0 border-black shadow-[12px_12px_0_#f6b40e]"
            />
            <p className="mt-3 text-[11px] text-white/50">
              {t.hero.photoCredit}{' '}
              <a href="https://commons.wikimedia.org/wiki/File:Nico_Paz_Argentina_v_Egypt_7_July_2026-031_(cropped).jpg" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white">
                {t.hero.photoCreditVia}
              </a>
            </p>
            <div className="absolute -bottom-6 -left-6 bg-white text-black border-2 border-black shadow-[6px_6px_0_#75aadb] px-5 py-4 max-w-xs">
              <p className="font-display text-2xl tracking-wide leading-none">
                {t.hero.quoteA} <span className="text-celeste-dark">{t.hero.quoteB}</span>
              </p>
              <p className="text-[11px] uppercase tracking-widest text-gray-500 mt-2">{t.hero.quoteBy}</p>
            </div>
          </div>
        </div>
        <div className="flag-bands relative z-10 h-3" aria-hidden="true" />
      </section>

      <Ticker t={t} />

      {/* ——— HISTORIA ——— */}
      <section id="historia" className="py-20 scroll-mt-28 bg-[#f5f8fb]">
        <div className="container-custom">
          <div className="max-w-2xl mb-12">
            <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
              <SunOfMayo className="h-6 w-6" /> {t.historia.kicker}
            </p>
            <h2 className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95] mb-4">
              {t.historia.titleA}<br />{lang === 'es' ? 'a ' : ''}<span className="text-celeste-dark">{t.historia.titleB}</span>
            </h2>
            <p className="text-gray-600 leading-relaxed">{t.historia.intro}</p>
          </div>

          <ol className="relative border-l-4 border-celeste ml-2 sm:ml-6 space-y-10">
            {t.historia.timeline.map((item) => (
              <li key={item.year} className="relative pl-8 sm:pl-12">
                <span className="absolute -left-[18px] top-1 flex h-8 w-8 items-center justify-center rounded-full bg-sol border-2 border-black font-display text-sm pt-0.5" aria-hidden="true">
                  {item.badge}
                </span>
                <p className="font-display text-3xl tracking-wide text-celeste-dark leading-none">
                  {item.year} <span className="text-black">— {item.title}</span>
                </p>
                <p className="mt-2 text-gray-700 leading-relaxed max-w-2xl">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ——— CULTURA ——— */}
      <section id="cultura" className="py-20 scroll-mt-28 bg-white">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
                <SunOfMayo className="h-6 w-6" /> {t.cultura.kicker}
              </p>
              <h2 className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95]">
                {t.cultura.titleA} <span className="text-celeste-dark">{t.cultura.titleB}</span>
              </h2>
            </div>
            <p className="text-gray-500 max-w-sm text-sm leading-relaxed">{t.cultura.intro}</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.cultura.cards.map((card, i) => {
              const Icon = CULTURE_ICONS[i];
              return (
                <article key={card.title} className="group border-2 border-black bg-white p-6 card-hover">
                  <span className={`mb-5 flex h-12 w-12 items-center justify-center border-2 border-black text-black ${CULTURE_ACCENTS[i]}`}>
                    <Icon size={24} strokeWidth={2.2} />
                  </span>
                  <h3 className="font-display text-3xl tracking-wide leading-none">{card.title}</h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-celeste-dark font-bold mt-1 mb-3">{card.sub}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{card.text}</p>
                </article>
              );
            })}
          </div>

          <figure className="mt-12 grid sm:grid-cols-2 gap-6">
            <div>
              <img src="/images/nico-paz-spain-1.jpg" alt={t.cultura.gallery.alt1} loading="lazy" className="w-full h-96 object-cover object-top border-2 border-black shadow-[8px_8px_0_#75aadb]" />
              <figcaption className="mt-3 text-[11px] text-gray-400">{t.cultura.gallery.cap1}</figcaption>
            </div>
            <div>
              <img src="/images/nico-paz-spain-2.jpg" alt={t.cultura.gallery.alt2} loading="lazy" className="w-full h-96 object-cover object-top border-2 border-black shadow-[8px_8px_0_#f6b40e]" />
              <figcaption className="mt-3 text-[11px] text-gray-400">{t.cultura.gallery.cap2}</figcaption>
            </div>
          </figure>

          <div className="mt-12 relative overflow-hidden bg-black text-white px-6 py-10 sm:px-12">
            <div className="albiceleste-stripes absolute inset-y-0 right-0 w-24 opacity-20" aria-hidden="true" />
            <div className="relative">
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-sol mb-3">{t.cultura.chant.kicker}</p>
              <p className="font-display text-4xl sm:text-6xl tracking-wide leading-tight">
                {t.cultura.chant.lineA} <span className="text-celeste">Nico Paz</span>!<br />
                {t.cultura.chant.lineB}
              </p>
              <p className="mt-3 text-white/60 text-sm max-w-lg">{t.cultura.chant.sub}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="fileteado-strip h-2.5" aria-hidden="true" />

      {/* ——— DESTACADOS ——— */}
      {featured.length > 0 && (
        <section id="destacados" className="py-16 bg-[#f5f8fb] scroll-mt-28">
          <div className="container-custom">
            <div className="flex justify-between items-end mb-8">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">{t.destacados.kicker}</p>
                <h2 className="font-display text-5xl tracking-wide leading-none">{t.destacados.title}</h2>
              </div>
              <Link href={`/${lang}/shop`} className="hidden sm:inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider underline decoration-sol decoration-2 underline-offset-4 hover:text-celeste-dark transition-colors">
                {t.destacados.viewAll} <ArrowRight size={15} />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} lang={lang} t={dict} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ——— RESPUESTA RÁPIDA · AEO ——— */}
      <section className="py-16 bg-white" aria-labelledby="quick-answer-title">
        <div className="container-custom">
          <div className="border-2 border-black bg-celeste-light/25 shadow-[8px_8px_0_#75aadb] p-6 sm:p-10 grid md:grid-cols-[1fr_320px] gap-8">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">{t.quick.kicker}</p>
              <h2 id="quick-answer-title" className="font-display text-4xl sm:text-5xl tracking-wide leading-[0.95] mb-4">{t.quick.title}</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                <strong>{t.quick.leadBold}</strong> {t.quick.leadRest}
              </p>
              <p className="text-gray-500 text-sm leading-relaxed">
                {t.quick.shortA}{' '}
                <a href="#historia" className="font-bold text-celeste-dark underline underline-offset-4">{t.quick.storyLink}</a>{' '}
                {t.quick.shortMiddle}{' '}
                <Link href={`/${lang}/shop`} className="font-bold text-celeste-dark underline underline-offset-4">{t.quick.shopLink}</Link>{t.quick.shortEnd}
              </p>
            </div>
            <dl className="space-y-3 text-sm">
              {t.quick.facts.map(([term, def]) => (
                <div key={term} className="flex justify-between gap-4 border-b border-black/10 pb-2">
                  <dt className="font-bold text-gray-500">{term}</dt>
                  <dd className="font-semibold text-right">{def}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ——— FAQ · AEO ——— */}
      <section id="faq" className="py-16 scroll-mt-28 bg-[#f5f8fb]" aria-labelledby="faq-title">
        <div className="container-custom max-w-4xl">
          <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
            <SunOfMayo className="h-6 w-6" /> {t.faq.kicker}
          </p>
          <h2 id="faq-title" className="font-display text-5xl tracking-wide leading-[0.95] mb-8">
            {t.faq.titleA} <span className="text-celeste-dark">Nico Paz</span> {t.faq.titleB}
          </h2>
          <div className="space-y-3">
            {t.faq.items.map((faq) => (
              <details key={faq.q} className="group border-2 border-black bg-white open:shadow-[6px_6px_0_#75aadb]">
                <summary className="cursor-pointer list-none px-5 py-4 font-bold flex items-center justify-between gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark">
                  {faq.q}
                  <span className="font-display text-2xl text-celeste-dark group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="px-5 pb-5 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ——— FUENTES OFICIALES · external links / E-E-A-T ——— */}
      <section className="py-16 bg-white" aria-labelledby="sources-title">
        <div className="container-custom">
          <p className="text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-2">{t.sources.kicker}</p>
          <h2 id="sources-title" className="font-display text-5xl tracking-wide leading-[0.95] mb-8">
            {t.sources.titleA} <span className="text-celeste-dark">{t.sources.titleB}</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.sources.items.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noopener" className="group border-2 border-black bg-white p-5 card-hover block">
                <span className="flex items-center justify-between gap-2 font-bold group-hover:text-celeste-dark">
                  {source.name}
                  <ExternalLink size={16} className="shrink-0 text-gray-400 group-hover:text-celeste-dark" />
                </span>
                <span className="mt-2 block text-sm text-gray-500 leading-relaxed">{source.desc}</span>
              </a>
            ))}
          </div>
          <p className="mt-6 text-sm text-gray-500">
            {t.sources.bottomA}{' '}
            <Link href={`/${lang}/shop`} className="font-bold text-celeste-dark underline underline-offset-4">{t.sources.shopLink}</Link>{' '}
            {t.sources.bottomB}{' '}
            <a href="#destacados" className="font-bold text-celeste-dark underline underline-offset-4">{t.sources.featuredLink}</a>{t.sources.bottomC}
          </p>
        </div>
      </section>

      {/* ——— TIENDA ——— */}
      <section className="pb-20 bg-white">
        <div className="container-custom">
          <div id="tienda" />
          <ProductGrid products={products} lang={lang} t={dict} />
        </div>
      </section>
    </>
  );
}
