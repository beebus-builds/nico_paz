import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Package, ChevronRight } from 'lucide-react';
import { getBundleBySlug, getBundles } from '@/lib/bundles';
import AddBundleButton from '@/components/AddBundleButton';
import BundleCard from '@/components/BundleCard';
import SunOfMayo from '@/components/SunOfMayo';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://nicopaz.com';

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  const bundle = await getBundleBySlug(id);
  if (!bundle) return { title: dict.bundles.notFoundTitle };
  const name = bundle.name[lang] || bundle.name.en;
  return {
    title: `${name} — ${dict.bundles.pageKicker}`,
    description: bundle.story[lang] || bundle.story.en || name,
    alternates: {
      canonical: `/${lang}/bundle/${bundle.slug}`,
      languages: { en: `/en/bundle/${bundle.slug}`, es: `/es/bundle/${bundle.slug}` },
    },
    openGraph: { title: name, description: bundle.story[lang] || bundle.story.en, images: bundle.image ? [{ url: bundle.image }] : [] },
  };
}

export default async function BundlePage({ params }) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.bundles;

  const bundle = await getBundleBySlug(id);
  if (!bundle) notFound();

  const name = bundle.name[lang] || bundle.name.en || bundle.slug;
  const story = bundle.story[lang] || bundle.story.en;
  const savings = bundle.originalPrice - bundle.bundlePrice;

  const moreBundles = (await getBundles()).filter((b) => b.id !== bundle.id).slice(0, 3);

  return (
    <section className="pt-36 pb-20">
      <div className="container-custom">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <Link href={`/${lang}`} className="hover:text-celeste-dark underline-offset-4 hover:underline">{dict.product.home}</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link href={`/${lang}/culture`} className="hover:text-celeste-dark underline-offset-4 hover:underline">{dict.nav.links.find((l) => l.path === '/culture')?.label || 'Culture'}</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="text-black" aria-current="page">{name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bundle.image || bundle.items[0]?.image}
              alt={name}
              className="w-full h-[420px] object-cover border-2 border-black shadow-[10px_10px_0_#75aadb]"
            />
            {bundle.items.length > 0 && (
              <div className="mt-4 flex gap-3">
                {bundle.items.map((item) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={item.id} src={item.image} alt={item.title} className="w-20 h-20 object-cover border-2 border-black" />
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
              <SunOfMayo className="h-5 w-5" /> {t.pageKicker}
            </p>
            <h1 className="font-display text-5xl sm:text-6xl tracking-wide leading-[0.95] mb-4">{name}</h1>
            {story && <p className="text-gray-600 leading-relaxed mb-8 max-w-lg">{story}</p>}

            <div className="border-2 border-black bg-white p-6 shadow-[8px_8px_0_#f6b40e] mb-8">
              <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-gray-500 mb-4">
                <Package size={15} /> {t.whatsInside}
              </p>
              <ul className="space-y-3 mb-6">
                {bundle.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 text-sm">
                    <Link href={`/${lang}/product/${item.id}`} className="font-semibold hover:text-celeste-dark underline-offset-4 hover:underline">
                      {item.title}
                    </Link>
                    <span className="text-gray-400">${item.price.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t-2 border-black pt-4 flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t.bundlePrice}</p>
                  <p className="font-display text-4xl tracking-wide text-celeste-dark">${bundle.bundlePrice.toFixed(2)}</p>
                  {savings > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      <span className="line-through">${bundle.originalPrice.toFixed(2)}</span> · {t.youSave} <strong className="text-black">${savings.toFixed(2)}</strong>
                    </p>
                  )}
                </div>
                {bundle.discountPercent > 0 && (
                  <span className="bg-sol border-2 border-black px-3 py-1.5 font-display text-2xl tracking-wide">−{bundle.discountPercent}%</span>
                )}
              </div>
            </div>

            <AddBundleButton bundle={bundle} lang={lang} t={t} />
          </div>
        </div>

        {moreBundles.length > 0 && (
          <div className="mt-20">
            <div className="fileteado-strip h-2 mb-10" aria-hidden="true" />
            <h2 className="font-display text-4xl tracking-wide mb-8">{t.completeRitual}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {moreBundles.map((b) => (
                <BundleCard key={b.id} bundle={b} lang={lang} t={t} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}