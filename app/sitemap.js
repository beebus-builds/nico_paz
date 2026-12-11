import { getProducts } from '@/lib/products';

export default function sitemap() {
  const base = 'https://nicopaz.com';
  const products = getProducts();
  return [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/shop`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    ...products.map((p) => ({
      url: `${base}/product/${p.id}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    })),
  ];
}
