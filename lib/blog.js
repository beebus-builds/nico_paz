import fs from 'node:fs';
import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';
import { getDoc, deleteDoc } from './docStore.js';

export function slugify(text) {
  return (
    (text || 'post')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 80) || 'post'
  );
}

function rowToPost(r) {
  return {
    id: r.id,
    slug: r.slug,
    title: { en: r.title_en || '', es: r.title_es || '' },
    excerpt: { en: r.excerpt_en || '', es: r.excerpt_es || '' },
    body: { en: r.body_en || '', es: r.body_es || '' },
    category: r.category || 'News',
    image: r.image || '',
    publishedAt: r.published_at ? new Date(r.published_at).toISOString().slice(0, 10) : '',
    featured: r.featured === true,
    status: r.status || 'published',
  };
}

const COLUMNS = 'id, slug, title_en, title_es, excerpt_en, excerpt_es, body_en, body_es, category, image, published_at, featured, status';

async function insertPostRow(p) {
  await pool.query(
    `INSERT INTO posts (${COLUMNS}) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (id) DO NOTHING`,
    [
      p.id, p.slug,
      p.title?.en || '', p.title?.es || '',
      p.excerpt?.en || '', p.excerpt?.es || '',
      p.body?.en || '', p.body?.es || '',
      p.category || 'News', p.image || '',
      p.publishedAt || new Date(),
      p.featured === true, p.status || 'published',
    ]
  );
}

async function seedIfEmpty() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM posts');
  if (rows[0].count > 0) return;

  const legacy = await getDoc('blog', 'posts');
  if (Array.isArray(legacy) && legacy.length) {
    for (const p of legacy) await insertPostRow(p);
    await deleteDoc('blog', 'posts');
    return;
  }

  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'data', 'posts.json'), 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const p of parsed) await insertPostRow({ id: p.id || uuidv4(), ...p });
    }
  } catch {
    // No seed available â€” blog starts empty.
  }
}

export async function getAllPosts() {
  await initSchema();
  await seedIfEmpty();
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM posts ORDER BY published_at DESC, created_at DESC`);
  return rows.map(rowToPost);
}

export async function getPublishedPosts() {
  await initSchema();
  await seedIfEmpty();
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM posts WHERE status = 'published' AND published_at <= NOW() ORDER BY published_at DESC, created_at DESC`
  );
  return rows.map(rowToPost);
}

export async function getPostBySlug(slug) {
  await initSchema();
  await seedIfEmpty();
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM posts WHERE slug = $1 AND status = 'published' AND published_at <= NOW()`,
    [slug]
  );
  return rows[0] ? rowToPost(rows[0]) : null;
}

export async function getPostByIdOrSlug(idOrSlug) {
  const posts = await getAllPosts();
  return posts.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
}

async function uniqueSlug(base, excludeId) {
  const { rows } = await pool.query('SELECT id, slug FROM posts');
  let slug = base;
  let n = 2;
  while (rows.some((r) => r.slug === slug && r.id !== excludeId)) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

function normalizeInput(data, existing) {
  return {
    id: existing?.id || uuidv4(),
    slug: data.slug || existing?.slug || slugify(data.title?.en || data.title?.es || 'post'),
    title: { en: data.title?.en ?? existing?.title?.en ?? '', es: data.title?.es ?? existing?.title?.es ?? '' },
    excerpt: { en: data.excerpt?.en ?? existing?.excerpt?.en ?? '', es: data.excerpt?.es ?? existing?.excerpt?.es ?? '' },
    body: { en: data.body?.en ?? existing?.body?.en ?? '', es: data.body?.es ?? existing?.body?.es ?? '' },
    category: data.category || existing?.category || 'News',
    image: data.image ?? existing?.image ?? '',
    publishedAt: data.publishedAt || existing?.publishedAt || new Date().toISOString(),
    featured: data.featured === true,
    status: data.status === 'draft' ? 'draft' : 'published',
  };
}

export async function createPost(data) {
  await initSchema();
  const post = normalizeInput(data, null);
  post.slug = await uniqueSlug(post.slug, null);
  await insertPostRow(post);
  return post;
}

export async function updatePost(idOrSlug, data) {
  await initSchema();
  const existing = await getPostByIdOrSlug(idOrSlug);
  if (!existing) return null;
  const merged = normalizeInput({ ...existing, ...data, title: { ...existing.title, ...(data.title || {}) } }, existing);
  merged.slug = await uniqueSlug(merged.slug, existing.id);
  await pool.query(
    `UPDATE posts SET slug=$2, title_en=$3, title_es=$4, excerpt_en=$5, excerpt_es=$6, body_en=$7, body_es=$8,
       category=$9, image=$10, published_at=$11, featured=$12, status=$13, updated_at=NOW() WHERE id=$1`,
    [
      merged.id, merged.slug,
      merged.title.en, merged.title.es,
      merged.excerpt.en, merged.excerpt.es,
      merged.body.en, merged.body.es,
      merged.category, merged.image, merged.publishedAt, merged.featured, merged.status,
    ]
  );
  return merged;
}

export async function deletePost(idOrSlug) {
  await initSchema();
  const res = await pool.query('DELETE FROM posts WHERE id = $1 OR slug = $1', [idOrSlug]);
  return res.rowCount > 0;
}
