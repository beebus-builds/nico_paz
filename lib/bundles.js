import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';
import { getProducts } from './products.js';

export function slugify(text) {
  return (
    (text || 'bundle')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 80) || 'bundle'
  );
}

function rowToBundle(r) {
  return {
    id: r.id,
    slug: r.slug,
    name: { en: r.name_en || '', es: r.name_es || '' },
    story: { en: r.story_en || '', es: r.story_es || '' },
    itemIds: Array.isArray(r.item_ids) ? r.item_ids : [],
    discountPercent: Number(r.discount_percent) || 0,
    image: r.image || '',
    active: r.active !== false,
  };
}

/** Public list with items resolved + bundle price computed. */
export async function getBundles({ includeInactive = false } = {}) {
  await initSchema();
  const { rows } = await pool.query(
    `SELECT * FROM bundles ${includeInactive ? '' : 'WHERE active = TRUE'} ORDER BY created_at ASC`
  );
  const products = await getProducts();
  return rows.map((r) => {
    const b = rowToBundle(r);
    const items = b.itemIds
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean)
      .map((p) => ({ id: p.id, title: p.title, price: p.price, image: p.image, category: p.category }));
    const original = items.reduce((sum, i) => sum + i.price, 0);
    return {
      ...b,
      items,
      originalPrice: Math.round(original * 100) / 100,
      bundlePrice: Math.round(original * (1 - b.discountPercent / 100) * 100) / 100,
    };
  });
}

export async function getBundleBySlug(slug) {
  const bundles = await getBundles();
  return bundles.find((b) => b.slug === slug) || null;
}

export async function createBundle(data) {
  await initSchema();
  const slug = data.slug ? slugify(data.slug) : slugify(data.name?.en || data.name || 'bundle');
  const bundle = {
    id: uuidv4(),
    slug: await uniqueSlug(slug),
    nameEn: data.name?.en || data.name_en || '',
    nameEs: data.name?.es || data.name_es || '',
    storyEn: data.story?.en || data.story_en || '',
    storyEs: data.story?.es || data.story_es || '',
    itemIds: Array.isArray(data.itemIds) ? data.itemIds : [],
    discountPercent: Math.max(0, Math.min(90, Math.round(Number(data.discountPercent) || 0))),
    image: data.image || '',
    active: data.active !== false,
  };
  await pool.query(
    `INSERT INTO bundles (id, slug, name_en, name_es, story_en, story_es, item_ids, discount_percent, image, active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [bundle.id, bundle.slug, bundle.nameEn, bundle.nameEs, bundle.storyEn, bundle.storyEs, JSON.stringify(bundle.itemIds), bundle.discountPercent, bundle.image, bundle.active]
  );
  // Return the resolved shape (nested name/story + items + pricing).
  return (await getBundles({ includeInactive: true })).find((b) => b.id === bundle.id) || bundle;
}

async function uniqueSlug(base) {
  const { rows } = await pool.query('SELECT slug FROM bundles');
  let slug = base;
  let n = 2;
  while (rows.some((r) => r.slug === slug)) slug = `${base}-${n++}`;
  return slug;
}

export async function updateBundle(id, data) {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM bundles WHERE id = $1', [id]);
  if (!rows[0]) return null;
  const existing = rowToBundle(rows[0]);
  const merged = {
    slug: data.slug !== undefined ? slugify(data.slug) : existing.slug,
    nameEn: data.name?.en ?? data.name_en ?? existing.name.en,
    nameEs: data.name?.es ?? data.name_es ?? existing.name.es,
    storyEn: data.story?.en ?? data.story_en ?? existing.story.en,
    storyEs: data.story?.es ?? data.story_es ?? existing.story.es,
    itemIds: Array.isArray(data.itemIds) ? data.itemIds : existing.itemIds,
    discountPercent: data.discountPercent !== undefined ? Math.max(0, Math.min(90, Math.round(Number(data.discountPercent) || 0))) : existing.discountPercent,
    image: data.image ?? existing.image,
    active: data.active !== undefined ? data.active !== false : existing.active,
  };
  await pool.query(
    `UPDATE bundles SET slug=$2, name_en=$3, name_es=$4, story_en=$5, story_es=$6, item_ids=$7, discount_percent=$8, image=$9, active=$10, updated_at=NOW() WHERE id=$1`,
    [id, merged.slug, merged.nameEn, merged.nameEs, merged.storyEn, merged.storyEs, JSON.stringify(merged.itemIds), merged.discountPercent, merged.image, merged.active]
  );
  return (await getBundles({ includeInactive: true })).find((b) => b.id === id) || { id, ...merged };
}

export async function deleteBundle(id) {
  await initSchema();
  const res = await pool.query('DELETE FROM bundles WHERE id = $1', [id]);
  return res.rowCount > 0;
}