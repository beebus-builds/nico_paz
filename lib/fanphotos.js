import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';

// Fan Wall UGC: fans upload photos wearing their Paz kit; the admin
// moderates (pending → approved/rejected) before anything goes public.

function rowToPhoto(r) {
  return {
    id: r.id,
    url: r.url,
    fanName: r.fan_name || '',
    city: r.city || '',
    lang: r.lang || '',
    status: r.status || 'pending',
    createdAt: r.created_at,
  };
}

export async function listApprovedPhotos() {
  await initSchema();
  const { rows } = await pool.query(
    `SELECT * FROM fan_photos WHERE status = 'approved' ORDER BY created_at DESC LIMIT 60`
  );
  return rows.map(rowToPhoto);
}

export async function listAllPhotos() {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM fan_photos ORDER BY created_at DESC');
  return rows.map(rowToPhoto);
}

export async function createFanPhoto({ url, fanName, city, lang }) {
  await initSchema();
  const photo = {
    id: uuidv4(),
    url,
    fanName: String(fanName || '').trim().slice(0, 40),
    city: String(city || '').trim().slice(0, 60),
    lang: lang === 'en' ? 'en' : 'es',
  };
  await pool.query(
    'INSERT INTO fan_photos (id, url, fan_name, city, lang) VALUES ($1,$2,$3,$4,$5)',
    [photo.id, url, photo.fanName, photo.city, photo.lang]
  );
  return { ...photo, status: 'pending' };
}

export async function setPhotoStatus(id, status) {
  await initSchema();
  if (!['pending', 'approved', 'rejected'].includes(status)) return null;
  const { rows } = await pool.query(
    'UPDATE fan_photos SET status = $2 WHERE id = $1 RETURNING *',
    [id, status]
  );
  return rows[0] ? rowToPhoto(rows[0]) : null;
}

export async function deleteFanPhoto(id) {
  await initSchema();
  const res = await pool.query('DELETE FROM fan_photos WHERE id = $1', [id]);
  return res.rowCount > 0;
}