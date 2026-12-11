import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { getProducts, getProductById } from '@/lib/products';
import ProductCard from '@/components/ProductCard';
import AddToCartButton from '@/components/AddToCartButton';

const SITE_URL = 'https://nicopaz.com';

export function generateStaticParams() {
  return getProducts().map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) return { title: 'Producto no encontrado' };
  return {
    title: product.title,
    description: `${product.description} Official Nico Paz store · $${product.price.toFixed(2)} · Worldwide shipping.`,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      title: `${product.title} — Nico Paz Tienda Oficial`,
      description: product.description,
      type: 'website',
      url: `${SITE_URL}/product/${product.id}`,
      images: [{ url: product.image, alt: product.title }],
    },
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();

  const related = getProducts()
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
      url: `${SITE_URL}/product/${product.id}`,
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
      { '@type': 'ListItem', position: 1, name: 'Inicio · Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'La Tienda · Shop', item: `${SITE_URL}/shop` },
      { '@type': 'ListItem', position: 3, name: product.title, item: `${SITE_URL}/product/${product.id}` },
    ],
  };

  return (
    <section className="pt-36 pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <div className="container-custom">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <Link href="/" className="hover:text-celeste-dark underline-offset-4 hover:underline">Inicio</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link href="/shop" className="hover:text-celeste-dark underline-offset-4 hover:underline">La Tienda</Link>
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
                {product.stock > 0 ? 'En stock · In Stock' : 'Sin stock · Out of Stock'}
              </span>
            </div>

            <AddToCartButton product={product} />

            <p className="mt-4 text-xs text-gray-500">
              Pago seguro · Secure checkout • Devoluciones gratis · Free returns • Envío a todo el mundo · Worldwide shipping
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Parte de la colección oficial de{' '}
              <Link href="/#historia" className="font-bold text-celeste-dark underline underline-offset-4">Nico Paz</Link>
              , el 10 argentino. Conocé{' '}
              <Link href="/#cultura" className="font-bold text-celeste-dark underline underline-offset-4">la cultura</Link>{' '}
              detrás de la camiseta.
            </p>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-20">
            <div className="fileteado-strip h-2 mb-10" aria-hidden="true" />
            <h2 className="font-display text-4xl tracking-wide mb-2">También te puede gustar</h2>
            <p className="text-sm uppercase tracking-wider text-gray-400 mb-8">You may also like · {product.category}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
