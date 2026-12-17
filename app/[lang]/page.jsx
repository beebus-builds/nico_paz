import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpen, Coffee, Image as ImageIcon, MessageCircle, ArrowRight } from 'lucide-react';
import ProductGrid from '@/components/ProductGrid';
import LeadCapture from '@/components/LeadCapture';
import ProductCard from '@/components/ProductCard';
import SunOfMayo from '@/components/SunOfMayo';
import MatchDaySection from '@/components/MatchDaySection';
import HinchadaMap from '@/components/HinchadaMap';
import { getProducts } from '@/lib/products';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

const EXPLORE_ICONS = [BookOpen, Coffee, ImageIcon, MessageCircle];
const EXPLORE_ACCENTS = ['bg-sol', 'bg-celeste', 'bg-[#d64550]', 'bg-[#2e9e63]'];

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
  const products = await getProducts();
  const featured = products.filter((p) => p.featured);

  return (
    <>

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
              <Link href={`/${lang}/story`} className="btn-outline inline-flex items-center">
                {t.hero.story}
              </Link>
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

      {/* ——— DÍA DE PARTIDO · countdown + matchday discount + predictions ——— */}
      <MatchDaySection lang={lang} t={dict.match} predictions={dict.predictions} />

      {/* ——— EXPLORAR · multipage hub ——— */}
      <section className="py-20 bg-[#f5f8fb]" aria-labelledby="explore-title">
        <div className="container-custom">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
                <SunOfMayo className="h-6 w-6" /> {t.explore.kicker}
              </p>
              <h2 id="explore-title" className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95]">
                {t.explore.titleA} <span className="text-celeste-dark">{t.explore.titleB}</span>
              </h2>
            </div>
            <p className="text-gray-500 max-w-sm text-sm leading-relaxed">{t.explore.intro}</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.explore.cards.map((card, i) => {
              const Icon = EXPLORE_ICONS[i];
              return (
                <Link
                  key={card.path}
                  href={`/${lang}${card.path}`}
                  className="group border-2 border-black bg-white p-6 card-hover block focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark"
                >
                  <span className={`mb-5 flex h-12 w-12 items-center justify-center border-2 border-black text-black ${EXPLORE_ACCENTS[i]}`}>
                    <Icon size={24} strokeWidth={2.2} />
                  </span>
                  <h3 className="font-display text-3xl tracking-wide leading-none group-hover:text-celeste-dark transition-colors">{card.title}</h3>
                  <p className="mt-3 text-sm text-gray-600 leading-relaxed">{card.text}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-celeste-dark">
                    {t.explore.open} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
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
                <Link href={`/${lang}/story`} className="font-bold text-celeste-dark underline underline-offset-4">{t.quick.storyLink}</Link>{' '}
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

      {/* ——— LA HINCHADA GLOBAL · fan stats from real orders ——— */}
      <HinchadaMap lang={lang} t={dict.fans} />

      {/* ——— LEAD CAPTURE ——— */}
      <section className="py-16 bg-white" aria-label={dict.leadGen.kicker}>
        <div className="container-custom max-w-3xl">
          <LeadCapture lang={lang} t={dict.leadGen} source="home-band" />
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
