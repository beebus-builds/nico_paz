// Generates VAPID keys for web push and appends them to .env (idempotent).
// Keys are never printed. Run: node scripts/generate-vapid.mjs
// Remember: the same two vars must exist in Vercel → Environment Variables.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const webpush = require('web-push');

const envPath = path.join(process.cwd(), '.env');
const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

if (env.includes('VAPID_PUBLIC_KEY=') && env.includes('VAPID_PRIVATE_KEY=')) {
  console.log('[vapid] keys already present in .env — nothing to do');
  process.exit(0);
}

const keys = webpush.generateVAPIDKeys();
const block =
  `\n# Web Push (PWA notifications) — generated ${new Date().toISOString().slice(0, 10)}\n` +
  `VAPID_PUBLIC_KEY=${keys.publicKey}\n` +
  `VAPID_PRIVATE_KEY=${keys.privateKey}\n`;

fs.appendFileSync(envPath, block);
console.log('[vapid] generated keypair and appended to .env');
console.log('[vapid] next: add VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY to Vercel env vars too');