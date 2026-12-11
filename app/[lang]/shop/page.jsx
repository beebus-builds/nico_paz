import { notFound } from 'next/navigation';
import ProductGrid from '@/components/ProductGrid';
import SunOfMayo from '@/components/SunOfMayo';
import { getProducts } from '@/lib/products';
import { hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.shop.metaTitle,
    description: dict.shop.metaDesc,
    alternates: {
      canonical: `/${lang}/shop`,
      languages: { en: '/en/shop', es: '/es/shop', 'x-default': '/es/shop' },
    },
  };
}

export default async function ShopPage({ params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const products = await getProducts();

  return (
    <section className="pt-36 pb-20 bg-white">
      <div className="container-custom">
        <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
          <SunOfMayo className="h-6 w-6" /> {dict.shop.kicker}
        </p>
        <h1 className="font-display text-6xl sm:text-7xl tracking-wide leading-[0.95] mb-4">
          {dict.shop.titleA} <span className="text-celeste-dark">{dict.shop.titleB}</span>
        </h1>
        <p className="text-gray-600 max-w-2xl leading-relaxed mb-4">{dict.shop.intro}</p>
        <ProductGrid products={products} lang={lang} t={dict} />
      </div>
    </section>
  );
}
