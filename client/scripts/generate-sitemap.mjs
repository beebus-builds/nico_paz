import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://nicopaz.com';
const today = new Date().toISOString().slice(0, 10);

const productsPath = path.join(__dirname, '../../server/data/products.json');
let products = [];
try {
  products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
} catch {
  console.warn('[sitemap] products.json not found — generating base sitemap only');
}

const urls = [
  { loc: `${SITE}/`, changefreq: 'weekly', priority: '1.0' },
  { loc: `${SITE}/shop`, changefreq: 'weekly', priority: '0.9' },
  ...products.map((p) => ({
    loc: `${SITE}/product/${p.id}`,
    changefreq: 'monthly',
    priority: '0.7',
  })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;

const out = path.join(__dirname, '../public/sitemap.xml');
fs.writeFileSync(out, xml);
console.log(`[sitemap] wrote ${urls.length} URLs to ${out}`);
