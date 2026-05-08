import 'server-only';
import { Pool } from 'pg';

declare global {
  // eslint-disable-next-line no-var
  var __docwrenchPgPool: Pool | undefined;
}

const pool =
  global.__docwrenchPgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
  });

if (process.env.NODE_ENV !== 'production') {
  global.__docwrenchPgPool = pool;
}

export { pool };
