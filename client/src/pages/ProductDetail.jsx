import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingBag, ArrowLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useRouteSeo, useJsonLd, SITE_URL } from '../seo/useSeo';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    fetch('/api/products')
      .then((r) => r.json())
      .then((all) => {
        const current = all.find((p) => p.id === id);
        if (current) {
          setRelated(all.filter((p) => p.id !== id && p.category === current.category).slice(0, 4));
        }
      })
      .catch(() => {});
  }, [id]);

  useRouteSeo(
    product
      ? {
          path: `/product/${product.id}`,
          title: `${product.title} — Nico Paz Tienda Oficial`,
          description: `${product.description} Official Nico Paz store · $${product.price.toFixed(2)} · Worldwide shipping.`,
          type: 'product',
          image: product.image,
        }
      : null
  );

  useJsonLd(
    'product-schema',
    product
      ? {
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
            availability:
              product.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            seller: { '@id': `${SITE_URL}/#nico-paz` },
          },
        }
      : null
  );

  useJsonLd(
    'breadcrumb-schema',
    product
      ? {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio · Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'La Tienda · Shop', item: `${SITE_URL}/shop` },
            {
              '@type': 'ListItem',
              position: 3,
              name: product.title,
              item: `${SITE_URL}/product/${product.id}`,
            },
          ],
        }
      : null
  );

  if (loading) return (
    <div className="container-custom py-20 text-center">
      <p className="text-gray-500">Loading product...</p>
    </div>
  );
  if (!product) return (
    <div className="container-custom py-20 text-center">
      <p className="text-gray-500">Product not found.</p>
      <Link to="/" className="mt-4 inline-block text-sm font-bold underline">Back to home</Link>
    </div>
  );

  return (
    <section className="pt-36 pb-12">
      <div className="container-custom">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <Link to="/" className="hover:text-celeste-dark underline-offset-4 hover:underline">Inicio</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link to="/shop" className="hover:text-celeste-dark underline-offset-4 hover:underline">La Tienda</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="text-black" aria-current="page">{product.title}</span>
        </nav>
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="lg:w-1/2">
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-[500px] object-cover border border-black/10 shadow-lg"
            />
          </div>
          <div className="lg:w-1/2 flex flex-col">
            <button
              onClick={() => navigate('/shop')}
              className="inline-flex items-center gap-2 mb-6 text-sm font-bold uppercase tracking-wider text-gray-600 hover:text-celeste-dark transition-colors"
            >
              <ArrowLeft size={16} /> Volver a la tienda · Back to shop
            </button>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-500">
                {product.category}
              </span>
              <span className="text-xs font-bold text-black">{product.subtitle}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">{product.title}</h1>
            <p className="text-gray-600 text-sm mb-6 leading-relaxed">
              {product.description}
            </p>
            <div className="mb-6">
              <span className="text-2xl font-bold">$ {product.price.toFixed(2)}</span>
              <span className="ml-2 text-sm text-gray-500">
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <label className="text-sm font-medium text-gray-700">Quantity</label>
              <div className="flex items-center border border-black/30">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors"
                >
                  –
                </button>
                <input
                  type="number"
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-12 h-10 text-center border-x border-black/30 text-black font-medium outline-none"
                  min="1"
                  max={product.stock}
                />
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="w-10 h-10 flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={() => addToCart({ ...product, quantity: qty })}
              disabled={product.stock === 0}
              className={`w-full py-4 rounded-none font-bold tracking-wider uppercase text-[11px] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                product.stock === 0
                  ? 'bg-gray-200 text-gray-500 border border-gray-300'
                  : 'bg-black text-white border border-black hover:bg-gray-800'
              }`}
            >
              {product.stock === 0 ? 'Out of Stock' : <><ShoppingBag size={18} className="mr-2" /> Add to Cart</>}
            </button>

            <p className="mt-4 text-xs text-gray-500">
              Pago seguro · Secure checkout • Devoluciones gratis · Free returns • Envío a todo el mundo · Worldwide shipping
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Parte de la colección oficial de{' '}
              <Link to="/#historia" className="font-bold text-celeste-dark underline underline-offset-4">Nico Paz</Link>
              , el 10 argentino. Conocé{' '}
              <Link to="/#cultura" className="font-bold text-celeste-dark underline underline-offset-4">la cultura</Link>{' '}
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
                <ProductCard key={item.id} product={item} onAdd={(p) => addToCart(p, 1)} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
