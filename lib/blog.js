import fs from 'node:fs';
import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';

const DATA_DIR = path.join(process.cwd(), 'data');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJSON(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, 'utf8');
    return raw.trim() ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(file, data) {
  ensureDataDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

const SEED = [
  {
    slug: 'nicos-magic-albiceleste',
    title: {
      en: 'The No. 10 leading Argentina\'s new golden generation',
      es: 'El 10 que lidera la nueva generación dorada de Argentina',
    },
    excerpt: {
      en: 'Born in Tenerife, raised at Real Madrid, shining in Serie A — how Nico Paz became the heartbeat of La Albiceleste\'s next era.',
      es: 'Nacido en Tenerife, formado en el Real Madrid, brillando en la Serie A — así se convirtió Nico Paz en el corazón de la nueva era albiceleste.',
    },
    body: {
      en: 'Some players inherit a jersey. Nico Paz chose one.\n\nBorn in Tenerife to Argentine defender Pablo Paz, Nico grew up between Spanish pitches and Argentine stories told at home — Maradona, Riquelme, and the celeste y blanca that always hung in his room.\n\nReal Madrid\'s academy shaped the left foot. Champions League nights proved the character. And in 2024, the call every kid dreams about arrived: Argentina. Since then, the No. 10 has been pulling the strings for La Albiceleste — short passes, long visions, and moments of pure magic.\n\nThis is only the beginning, che.',
      es: 'Algunos jugadores heredan una camiseta. Nico Paz la eligió.\n\nNacido en Tenerife, hijo del defensor argentino Pablo Paz, Nico creció entre canchas españolas e historias argentinas contadas en casa — Maradona, Riquelme, y la celeste y blanca colgando siempre en su cuarto.\n\nLa cantera del Real Madrid pulió su zurda. Las noches de Champions probaron su carácter. Y en 2024 llegó el llamado que sueña todo pibe: Argentina. Desde entonces, el 10 maneja los hilos de la Albiceleste — pases cortos, visiones largas y momentos de magia pura.\n\nY esto recién empieza, che.',
    },
    category: 'Team',
    image: '/images/nico-paz-hero.jpg',
    publishedAt: '2026-11-20',
    featured: true,
  },
  {
    slug: 'matchday-rituals-mate-asado',
    title: {
      en: 'Matchday rituals: mate, asado and the hinchada',
      es: 'Rituales de partido: mate, asado y la hinchada',
    },
    excerpt: {
      en: 'Before the whistle blows, Argentina already won the morning: mate at dawn, asado with family, and ninety minutes sung from the heart.',
      es: 'Antes del silbato, Argentina ya ganó la mañana: mate al amanecer, asado en familia y noventa minutos cantados con el corazón.',
    },
    body: {
      en: 'Ask any Argentine where the match really starts and they won\'t say the stadium. It starts at dawn, sharing a mate.\n\nThen comes the asado — fire, family, and the sacred debate over the starting eleven. By kickoff, the whole country is already tuned in, scarves up, voices ready.\n\nThat\'s the culture Nico Paz carries onto the pitch: play like your neighborhood is watching, because it is.',
      es: 'Preguntale a cualquier argentino dónde empieza realmente el partido y no va a decir el estadio. Empieza al amanecer, compartiendo un mate.\n\nDespués viene el asado — fuego, familia y el sagrado debate sobre el once titular. Para el pitazo inicial, todo el país ya está conectado, con la bufanda en alto y la voz lista.\n\nEsa es la cultura que Nico Paz lleva a la cancha: jugá como si tu barrio te mirara, porque te mira.',
    },
    category: 'Culture',
    image: '/images/nico-paz-spain-1.jpg',
    publishedAt: '2026-11-28',
    featured: false,
  },
  {
    slug: 'world-cup-final-memories',
    title: {
      en: 'World Cup final nights: photos that stay forever',
      es: 'Noches de final del Mundial: fotos que quedan para siempre',
    },
    excerpt: {
      en: 'Argentina vs Spain, the biggest stage of all. Relive the moments behind our gallery — the celeste y blanca under the lights.',
      es: 'Argentina vs España, el escenario más grande de todos. Reviví los momentos detrás de nuestra galería — la celeste y blanca bajo las luces.',
    },
    body: {
      en: 'Some matches end. Others become part of who you are.\n\nOur gallery brings you close to the moments: Nico Paz wearing the Albiceleste against Egypt and Spain at the 2026 World Cup — sweat, focus, and that left foot ready to draw another line of magic.\n\nHead to the Gallery page and feel it again, che.',
      es: 'Algunos partidos terminan. Otros pasan a ser parte de lo que sos.\n\nNuestra galería te acerca a los momentos: Nico Paz con la Albiceleste frente a Egipto y España en el Mundial 2026 — sudor, concentración, y esa zurda lista para dibujar otra línea de magia.\n\nAndá a la Galería y sentilo otra vez, che.',
    },
    category: 'Team',
    image: '/images/nico-paz-spain-2.jpg',
    publishedAt: '2026-12-05',
    featured: false,
  },
];

export function slugify(text) {
  return (text || 'post')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80) || 'post';
}

function uniqueSlug(posts, base, excludeId) {
  let slug = base;
  let n = 2;
  while (posts.some((p) => p.slug === slug && p.id !== excludeId)) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

export function getAllPosts() {
  if (!fs.existsSync(POSTS_FILE)) {
    writeJSON(POSTS_FILE, SEED.map((p) => ({ id: uuidv4(), ...p })));
  }
  return readJSON(POSTS_FILE, []);
}

export function getPublishedPosts() {
  return getAllPosts()
    .filter((p) => p.status !== 'draft')
    .sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
}

export function getPostBySlug(slug) {
  return getPublishedPosts().find((p) => p.slug === slug) || null;
}

export function getPostByIdOrSlug(idOrSlug) {
  const posts = getAllPosts();
  return posts.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
}

function normalizePost(data, existing) {
  const posts = getAllPosts();
  const baseSlug = slugify(data.slug || data.title?.en || existing?.slug || 'post');
  return {
    id: existing?.id || uuidv4(),
    slug: uniqueSlug(posts, baseSlug, existing?.id),
    title: { en: data.title?.en || existing?.title?.en || '', es: data.title?.es || existing?.title?.es || '' },
    excerpt: { en: data.excerpt?.en || existing?.excerpt?.en || '', es: data.excerpt?.es || existing?.excerpt?.es || '' },
    body: { en: data.body?.en || existing?.body?.en || '', es: data.body?.es || existing?.body?.es || '' },
    category: data.category || 'News',
    image: data.image || existing?.image || '',
    publishedAt: data.publishedAt || existing?.publishedAt || new Date().toISOString().slice(0, 10),
    featured: data.featured === true,
    status: data.status === 'draft' ? 'draft' : 'published',
  };
}

export function createPost(data) {
  const posts = getAllPosts();
  const post = normalizePost(data, null);
  posts.push(post);
  writeJSON(POSTS_FILE, posts);
  return post;
}

export function updatePost(idOrSlug, data) {
  const posts = getAllPosts();
  const index = posts.findIndex((p) => p.id === idOrSlug || p.slug === idOrSlug);
  if (index === -1) return null;
  posts[index] = normalizePost({ ...posts[index], ...data }, posts[index]);
  writeJSON(POSTS_FILE, posts);
  return posts[index];
}

export function deletePost(idOrSlug) {
  const posts = getAllPosts();
  const filtered = posts.filter((p) => p.id !== idOrSlug && p.slug !== idOrSlug);
  if (filtered.length === posts.length) return false;
  writeJSON(POSTS_FILE, filtered);
  return true;
}
