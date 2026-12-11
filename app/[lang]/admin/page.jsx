'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import AdminForm from '@/components/AdminForm';
import Link from 'next/link';
import { Plus, LayoutGrid, DollarSign } from 'lucide-react';
import { useParams } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';

export default function Admin() {
  const { lang: langParam } = useParams();
  const lang = langParam === 'en' ? 'en' : 'es';
  const dict = getDictionary(lang);
  const t = dict.admin;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { itemCount, subtotal } = useCart();

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id) => {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleProductCreated = (newProduct) => {
    setProducts(prev => [...prev, newProduct]);
  };

  if (loading) return (
    <div className="container-custom py-20 text-center">
      <p className="text-gray-500">{t.loading}</p>
    </div>
  );

  return (
    <section className="pt-32 pb-12">
      <div className="container-custom">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold tracking-tighter mb-1">{t.title}</h2>
            <p className="text-gray-500 text-sm uppercase tracking-wider">{t.sub}</p>
          </div>
          <Link href={`/${lang}`} className="text-sm font-medium text-gray-600 hover:text-black transition-colors">
            {t.back}
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-6 mb-10">
          <div className="bg-black p-6 rounded-none text-white">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs text-gray-400 uppercase tracking-wider">{t.totalProducts}</span>
              <Plus size={16} className="opacity-50" />
            </div>
            <div className="text-3xl font-bold">{products.length}</div>
          </div>
          <div className="bg-black p-6 rounded-none text-white">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs text-gray-400 uppercase tracking-wider">{t.cartItems}</span>
              <LayoutGrid size={16} className="opacity-50" />
            </div>
            <div className="text-3xl font-bold">{itemCount}</div>
          </div>
          <div className="bg-black p-6 rounded-none text-white">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs text-gray-400 uppercase tracking-wider">{t.cartValue}</span>
              <DollarSign size={16} className="opacity-50" />
            </div>
            <div className="text-3xl font-bold">${subtotal.toFixed(2)}</div>
          </div>
        </div>

        <AdminForm onSubmit={handleProductCreated} t={dict.adminForm} />

        <div className="mt-12">
          <h3 className="text-xl font-bold mb-6">{t.catalog}</h3>
          {products.length === 0 ? (
            <p className="text-gray-500">{t.noProducts}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-black/10">
                <thead>
                  <tr className="border-b border-black/10 bg-black/5">
                    <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500">{t.image}</th>
                    <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500">{t.productTitle}</th>
                    <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500">{t.category}</th>
                    <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">{t.price}</th>
                    <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">{t.stock}</th>
                    <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-black/10 hover:bg-black/5 transition-colors">
                      <td className="py-4 px-4">
                        <img src={p.image} alt={p.title} className="w-12 h-12 object-cover rounded-none border border-black/10" />
                      </td>
                      <td className="py-4 px-4 font-medium">{p.title}</td>
                      <td className="py-4 px-4 text-sm text-gray-600">{p.category}</td>
                      <td className="py-4 px-4 text-sm font-bold text-right">$ {p.price.toFixed(2)}</td>
                      <td className="py-4 px-4 text-sm text-right">{p.stock}</td>
                      <td className="py-4 px-4 text-right">
                        <button className="text-xs text-black/60 hover:text-black underline decoration-gray-300 decoration-1 underline-offset-2 mr-3">{t.edit}</button>
                        <button onClick={() => handleDelete(p.id)} className="text-xs text-red-600 hover:text-red-800 underline decoration-red-200 decoration-1 underline-offset-2">{t.delete}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
