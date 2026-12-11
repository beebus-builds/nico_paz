import { getProducts } from '@/lib/products';
import { locales } from '@/lib/i18n/dictionaries';

export default function sitemap() {
  const base = 'https://nicopaz.com';
  const now = new Date();
  const products = getProducts();

  const entries = [];
  for (const lang of locales) {
    entries.push({
      url: `${base}/${lang}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
      alternates: { languages: { en: `${base}/en`, es: `${base}/es` } },
    });
    entries.push({
      url: `${base}/${lang}/shop`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: { languages: { en: `${base}/en/shop`, es: `${base}/es/shop` } },
    });
    for (const p of products) {
      entries.push({
        url: `${base}/${lang}/product/${p.id}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: {
          languages: {
            en: `${base}/en/product/${p.id}`,
            es: `${base}/es/product/${p.id}`,
          },
        },
      });
    }
  }
  return entries;
}
