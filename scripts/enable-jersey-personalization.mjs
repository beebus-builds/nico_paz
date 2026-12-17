// Idempotent: marks jersey products as personalizable in an existing database
// (the column is added automatically by initSchema on first contact).
// Run: node --env-file=.env scripts/enable-jersey-personalization.mjs
import { initSchema } from '../lib/db.js';
import { pool } from '../lib/db.js';

await initSchema();

const res = await pool.query(
  `UPDATE products SET personalizable = TRUE
   WHERE personalizable = FALSE
     AND (category = 'Jerseys' OR title ILIKE '%jersey%' OR title ILIKE '%camiseta%')`
);

console.log(`[personalize] marked ${res.rowCount} product(s) as personalizable`);
process.exit(0);