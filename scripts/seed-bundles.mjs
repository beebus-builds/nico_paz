// Idempotent: seeds the two culture bundles (resolved by product title so it
// works on any database). Run: node --env-file=.env scripts/seed-bundles.mjs
import { initSchema, pool } from '../lib/db.js';
import { getBundles, createBundle } from '../lib/bundles.js';

await initSchema();

const existing = await getBundles({ includeInactive: true });
const { rows: products } = await pool.query('SELECT id, title FROM products');
const find = (re) => products.find((p) => re.test(p.title))?.id;

const seeds = [
  {
    slug: 'mate-ritual',
    data: {
      slug: 'mate-ritual',
      name: { en: 'The Mate Ritual', es: 'El Ritual del Mate' },
      story: {
        en: 'Sharing a mate is sharing everything. The PAZ 10 home jersey plus the supporter scarf — the classic combo for matchday and every mate circle in between.',
        es: 'Compartir mate es compartir todo. La camiseta PAZ 10 local más la bufana de la hinchada — el combo clásico para el día de partido y para cada ronda de mate.',
      },
      itemIds: [find(/home jersey/i), find(/scarf/i)].filter(Boolean),
      discountPercent: 10,
      image: '',
      active: true,
    },
  },
  {
    slug: 'training-mode',
    data: {
      slug: 'training-mode',
      name: { en: 'Training Mode', es: 'Modo Entrenamiento' },
      story: {
        en: 'Train like the No. 10: moisture-wicking shorts plus the premium hoodie. From the dirt pitch to the street, celeste y blanca always.',
        es: 'Entrená como el 10: short con tecnología que absorbe la humedad más la premium hoodie. Del potrero a la calle, siempre celeste y blanca.',
      },
      itemIds: [find(/shorts/i), find(/hoodie/i)].filter(Boolean),
      discountPercent: 10,
      image: '',
      active: true,
    },
  },
];

for (const seed of seeds) {
  if (existing.some((b) => b.slug === seed.slug)) {
    console.log(`[bundles] ${seed.slug} already exists — skipped`);
    continue;
  }
  if (seed.data.itemIds.length < 2) {
    console.log(`[bundles] ${seed.slug} skipped (required products not found)`);
    continue;
  }
  await createBundle(seed.data);
  console.log(`[bundles] created ${seed.slug}`);
}

console.log('[bundles] done');
process.exit(0);