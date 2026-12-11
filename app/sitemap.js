import { getProducts } from '@/lib/products';
import { locales } from '@/lib/i18n/dictionaries';

const PAGES = [
  { path: '', changeFrequency: 'weekly', priority: 1 },
  { path: '/shop', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/story', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/culture', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/gallery', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/faq', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/blog', changeFrequency: 'daily', priority: 0.8 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.6 },
];

export default async function sitemap() {
  const base = 'https://nicopaz.com';
  const now = new Date();
  const products = await getProducts();

  const withAlternates = (path) => ({
    languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`])),
  });

  const entries = [];
  for (const lang of locales) {
    for (const page of PAGES) {
      entries.push({
        url: `${base}/${lang}${page.path}`,
        lastModified: now,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: withAlternates(page.path),
      });
    }
    for (const p of products) {
      entries.push({
        url: `${base}/${lang}/product/${p.id}`,
        lastModified: now,
        changeFrequency: 'monthly',
        priority: 0.7,
        alternates: withAlternates(`/product/${p.id}`),
      });
    }
  }
  return entries;
}
