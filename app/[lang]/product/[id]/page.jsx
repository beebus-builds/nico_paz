import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { getProducts, getProductById } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import AddToCartButton from '@/components/AddToCartButton';
import LeadCapture from '@/components/LeadCapture';
import CertBadge from '@/components/CertBadge';
import RestockAlertForm from '@/components/RestockAlertForm';
import BundleStrip from '@/components/BundleStrip';
import { locales, hasLocale, getDictionary } from '@/lib/i18n/dictionaries';

const SITE_URL = 'https://nicopaz.com';

export async function generateStaticParams() {
  const products = await getProducts();
  return locales.flatMap((lang) => products.map((p) => ({ lang, id: p.id })));
}

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  const product = await getProductById(id);
  if (!product) return { title: dict.product.shop };
  return {
    title: product.title,
    description: `${product.description} Nico Paz · $${product.price.toFixed(2)} · ${lang === 'es' ? 'Envío a todo el mundo.' : 'Worldwide shipping.'}`,
    alternates: {
      canonical: `/${lang}/product/${product.id}`,
      languages: {
        en: `/en/product/${product.id}`,
        es: `/es/product/${product.id}`,
        'x-default': `/es/product/${product.id}`,
      },
    },
    openGraph: {
      title: product.title,
      description: product.description,
      type: 'website',
      url: `${SITE_URL}/${lang}/product/${product.id}`,
      images: [{ url: product.image, alt: product.title }],
    },
  };
}

export default async function ProductPage({ params }) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.product;
  const product = await getProductById(id);
  if (!product) notFound();

  const related = (await getProducts())
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    image: product.image,
    category: product.category,
    brand: { '@type': 'Brand', name: 'Nico Paz — Tienda Oficial' },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/${lang}/product/${product.id}`,
      priceCurrency: 'USD',
      price: product.price.toFixed(2),
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@id': `${SITE_URL}/#nico-paz` },
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.home, item: `${SITE_URL}/${lang}` },
      { '@type': 'ListItem', position: 2, name: t.shop, item: `${SITE_URL}/${lang}/shop` },
      { '@type': 'ListItem', position: 3, name: product.title, item: `${SITE_URL}/${lang}/product/${product.id}` },
    ],
  };

  return (
    <section className="pt-36 pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <div className="container-custom">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <Link href={`/${lang}`} className="hover:text-celeste-dark underline-offset-4 hover:underline">{t.home}</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link href={`/${lang}/shop`} className="hover:text-celeste-dark underline-offset-4 hover:underline">{t.shop}</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="text-black" aria-current="page">{product.title}</span>
        </nav>

        <div className="flex flex-col lg:flex-row gap-12">
          <div className="lg:w-1/2">
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-[500px] object-cover border-2 border-black shadow-[10px_10px_0_#75aadb]"
            />
          </div>
          <div className="lg:w-1/2 flex flex-col">
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500">{product.category}</span>
              <span className="text-xs font-bold text-black">{product.subtitle}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">{product.title}</h1>
            <p className="text-gray-600 text-sm mb-6 leading-relaxed">{product.description}</p>
            <div className="mb-6">
              <span className="text-2xl font-bold">$ {product.price.toFixed(2)}</span>
              <span className="ml-2 text-sm text-gray-500">
                {product.stock > 0 ? t.inStock : t.outOfStock}
              </span>
            </div>

            <CertBadge productId={product.id} lang={lang} t={dict.cert} />

            <AddToCartButton product={product} labels={t} />

            {product.stock === 0 && <RestockAlertForm productId={product.id} lang={lang} t={t} />}

            <p className="mt-4 text-xs text-gray-500">{t.secureLine}</p>
            <p className="mt-2 text-xs text-gray-400">
              {t.partA}{' '}
              <Link href={`/${lang}/story`} className="font-bold text-celeste-dark underline underline-offset-4">{t.storyLink}</Link>
              {t.partB}{' '}
              <Link href={`/${lang}/culture`} className="font-bold text-celeste-dark underline underline-offset-4">{t.cultureLink}</Link>{' '}
              {t.partC}
            </p>
            <LeadCapture lang={lang} t={dict.leadGen} source="product" variant="inline" />
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-20">
            <div className="fileteado-strip h-2 mb-10" aria-hidden="true" />
            <h2 className="font-display text-4xl tracking-wide mb-2">{t.relatedTitle}</h2>
            <p className="text-sm uppercase tracking-wider text-gray-400 mb-8">{t.relatedSub} · {product.category}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} lang={lang} t={dict} />
              ))}
            </div>
          </div>
        )}

        <BundleStrip productId={product.id} lang={lang} t={dict.bundles} />
      </div>
    </section>
  );
}
