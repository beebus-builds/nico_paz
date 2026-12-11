import Link from 'next/link';
import SunOfMayo from '@/components/SunOfMayo';

export default function NotFound() {
  return (
    <section className="pt-40 pb-24 text-center">
      <div className="container-custom flex flex-col items-center">
        <SunOfMayo className="h-20 w-20 mb-6" />
        <h1 className="font-display text-7xl tracking-wide mb-3">¡Uy, che! 404</h1>
        <p className="text-gray-500 mb-8">
          Esta página se fue al vestuario. This page went to the locker room.
        </p>
        <Link href="/" className="btn-primary">Volver al Inicio · Back Home</Link>
      </div>
    </section>
  );
}
