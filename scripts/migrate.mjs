#!/usr/bin/env node
// Tiny forward-only migration runner.
// Tracks applied filenames in `schema_migrations`; applies new files in
// lexicographic order inside a transaction. No down migrations on purpose —
// roll forward by writing a new migration.

import { readFile, readdir } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';
import pg from 'pg';

const __dirname = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(__dirname, '..', '.env.local') });
loadEnv({ path: resolve(__dirname, '..', '.env') });

const MIGRATIONS_DIR = resolve(__dirname, '..', 'migrations');

const { DATABASE_URL } = process.env;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set. Add it to .env.local.');
  process.exit(1);
}

const client = new pg.Client({ connectionString: DATABASE_URL });
await client.connect();

await client.query(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    filename TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`);

const files = (await readdir(MIGRATIONS_DIR))
  .filter((f) => f.endsWith('.sql'))
  .sort();

const { rows: applied } = await client.query(
  `SELECT filename FROM schema_migrations`,
);
const appliedSet = new Set(applied.map((r) => r.filename));

let appliedCount = 0;
for (const filename of files) {
  if (appliedSet.has(filename)) {
    console.log(`  skip   ${filename}`);
    continue;
  }
  const sql = await readFile(join(MIGRATIONS_DIR, filename), 'utf8');
  console.log(`  apply  ${filename}`);
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query(
      `INSERT INTO schema_migrations (filename) VALUES ($1)`,
      [filename],
    );
    await client.query('COMMIT');
    appliedCount++;
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(`failed: ${filename}`);
    console.error(err);
    process.exit(1);
  }
}

await client.end();
console.log(
  appliedCount === 0
    ? 'all migrations up to date'
    : `applied ${appliedCount} migration${appliedCount === 1 ? '' : 's'}`,
);
