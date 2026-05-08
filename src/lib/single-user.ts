import 'server-only';
import { pool } from './db/pool';

// Single-user mode: there is exactly one user — the local owner — and we are
// always them. No login, no session. To bring auth back, restore the proxy
// matcher in src/proxy.ts and switch callers from `getCurrentUserId()` back
// to `await auth()`.
//
// First request self-heals:
//   1. If a user with email `me@local` exists, use them.
//   2. Else, if any user exists (e.g. one left over from the magic-link test),
//      use the lowest id — preserves seed data across db:reset cycles.
//   3. Else, bootstrap a fresh solo user.

const SOLO_EMAIL = 'me@local';
let cachedId: string | null = null;

export async function getCurrentUserId(): Promise<string> {
  if (cachedId) return cachedId;

  const found = await pool.query<{ id: number }>(
    `SELECT id FROM users WHERE email = $1 LIMIT 1`,
    [SOLO_EMAIL],
  );
  if (found.rows[0]) {
    cachedId = String(found.rows[0].id);
    return cachedId;
  }

  const anyUser = await pool.query<{ id: number }>(
    `SELECT id FROM users ORDER BY id LIMIT 1`,
  );
  if (anyUser.rows[0]) {
    cachedId = String(anyUser.rows[0].id);
    return cachedId;
  }

  const inserted = await pool.query<{ id: number }>(
    `INSERT INTO users (email, name) VALUES ($1, $2) RETURNING id`,
    [SOLO_EMAIL, 'Me'],
  );
  cachedId = String(inserted.rows[0].id);
  return cachedId;
}
