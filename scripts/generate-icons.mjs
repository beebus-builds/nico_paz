// Generates PWA icons from an inline SVG (Albiceleste stripes + geometric "10"
// emblem — no font dependencies). Run: node scripts/generate-icons.mjs
import sharp from 'sharp';
import path from 'node:path';

const OUT = path.join(process.cwd(), 'public', 'icons');

function emblemSvg({ maskable = false } = {}) {
  const s = 512;
  const scale = maskable ? 0.7 : 1; // safe zone for maskable icons
  const o = (s - s * scale) / 2;
  const c = s / 2;

  // Five white vertical stripes over celeste.
  const stripes = [0.1, 0.3, 0.5, 0.7, 0.9]
    .map((p) => {
      const w = s * scale * 0.16;
      const x = o + s * scale * p - w / 2;
      return `<rect x="${x.toFixed(1)}" y="${o.toFixed(1)}" width="${w.toFixed(1)}" height="${(s * scale).toFixed(1)}" fill="#ffffff"/>`;
    })
    .join('');

  // Geometric "10" — bar + flag for the 1, ring for the 0. No fonts needed.
  const r = maskable ? 108 : 148;
  const barX = c - 62 * (r / 148);
  const barW = 34 * (r / 148);
  const barH = 128 * (r / 148);
  const flagW = 26 * (r / 148);
  const ringX = c + 46 * (r / 148);
  const ringR = 60 * (r / 148);
  const ringStroke = 34 * (r / 148);

  const border = maskable
    ? ''
    : `<rect x="8" y="8" width="496" height="496" fill="none" stroke="#000000" stroke-width="16"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <rect width="${s}" height="${s}" fill="#75AADB"/>
  ${stripes}
  <circle cx="${c}" cy="${c}" r="${r}" fill="#000000"/>
  <rect x="${barX.toFixed(1)}" y="${(c - barH / 2).toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" fill="#ffffff"/>
  <polygon points="${(barX).toFixed(1)},${(c - barH / 2 + 22).toFixed(1)} ${(barX - flagW).toFixed(1)},${(c - barH / 2).toFixed(1)} ${(barX).toFixed(1)},${(c - barH / 2).toFixed(1)}" fill="#ffffff"/>
  <circle cx="${ringX.toFixed(1)}" cy="${c}" r="${ringR.toFixed(1)}" fill="none" stroke="#ffffff" stroke-width="${ringStroke.toFixed(1)}"/>
  ${border}
</svg>`;
}

const targets = [
  ['icon-192.png', 192, {}],
  ['icon-512.png', 512, {}],
  ['icon-512-maskable.png', 512, { maskable: true }],
  ['apple-touch-icon.png', 180, {}],
];

for (const [file, size, opts] of targets) {
  await sharp(Buffer.from(emblemSvg(opts))).resize(size, size).png().toFile(path.join(OUT, file));
  console.log(`[icons] wrote public/icons/${file} (${size}px)`);
}
console.log('[icons] done');