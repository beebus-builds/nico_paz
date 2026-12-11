import ProductGrid from '@/components/ProductGrid';
import SunOfMayo from '@/components/SunOfMayo';
import { getProducts } from '@/lib/products';

export const metadata = {
  title: 'La Tienda · Shop — Jerseys, Training Gear & Collectibles',
  description:
    'Browse the official Nico Paz collection: home and away jerseys (PAZ 10), training apparel, supporter accessories and signed collectibles. Worldwide shipping.',
  alternates: { canonical: '/shop' },
};

export default function ShopPage() {
  const products = getProducts();
  return (
    <section className="pt-36 pb-20 bg-white">
      <div className="container-custom">
        <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.25em] text-celeste-dark mb-3">
          <SunOfMayo className="h-6 w-6" /> Tienda Oficial · Official Store
        </p>
        <h1 className="font-display text-6xl sm:text-7xl tracking-wide leading-[0.95] mb-4">
          ¡Vamos de <span className="text-celeste-dark">Compras!</span>
        </h1>
        <p className="text-gray-600 max-w-2xl leading-relaxed mb-4">
          Toda la colección oficial de Nico Paz — del potrero a tu casa. Camisetas PAZ 10,
          indumentaria de entrenamiento y tesoros firmados, con envío a todo el mundo.
        </p>
        <ProductGrid products={products} />
      </div>
    </section>
  );
}
