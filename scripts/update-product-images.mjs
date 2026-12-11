import fs from 'node:fs';
import path from 'node:path';

const FILE = path.join(process.cwd(), 'data', 'products.json');
const MAP = [
  ['Home Jersey', '/images/products/home-jersey.jpg'],
  ['Away Jersey', '/images/products/away-jersey.jpg'],
  ['Training Shorts', '/images/products/training-shorts.jpg'],
  ['Signed Football', '/images/products/signed-ball.jpg'],
];

const products = JSON.parse(fs.readFileSync(FILE, 'utf8'));
for (const p of products) {
  const hit = MAP.find(([key]) => p.title.includes(key));
  if (hit) {
    p.image = hit[1];
    console.log(`updated: ${p.title} -> ${hit[1]}`);
  }
}
fs.writeFileSync(FILE, JSON.stringify(products, null, 2));
console.log('[images] seed catalog updated');
