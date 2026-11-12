#!/usr/bin/env node
// Delete terminal `dead` outbox rows older than a retention window, so the delivery
// history does not grow without bound. Dry-run by default: `--apply` performs the
// deletes. `--older-than-days` defaults to 30.
//
// `dead` is a terminal state: the message gave up after its retry budget. Deleting
// it removes delivery history from the UI but loses nothing that would still be
// delivered. Pending and delivered rows are never touched.
//
// Usage:
//   node --env-file=.env scripts/purge-dead-outbox.mjs --older-than-days 30        # dry run
//   node --env-file=.env scripts/purge-dead-outbox.mjs --older-than-days 30 --apply

import { Client } from 'pg';

const host = process.env.DB_HOST ?? 'localhost';
const port = Number(process.env.DB_PORT ?? '5432');
const user = process.env.DB_USER ?? 'cvem';
const password = process.env.DB_PASS ?? '';
const database = process.env.DB_NAME ?? 'cvem';

const argv = process.argv.slice(2);
const apply = argv.includes('--apply');
const daysIndex = argv.indexOf('--older-than-days');
const days = daysIndex >= 0 ? Number(argv[daysIndex + 1]) : 30;
if (!Number.isFinite(days) || days < 1) {
  console.error('--older-than-days needs a positive integer');
  process.exit(1);
}

const client = new Client({ host, port, user, password, database });
await client.connect();
try {
  const { rows } = await client.query(
    `SELECT count(*)::int AS n FROM delivery_outbox
     WHERE status = 'dead' AND created_at < now() - ($1 * interval '1 day')`,
    [days],
  );
  const count = rows[0].n;
  console.log(`${apply ? 'DELETE' : 'DRY-RUN'}: ${count} dead message(s) older than ${days} day(s)`);
  if (count > 0 && apply) {
    await client.query(
      `DELETE FROM delivery_outbox
       WHERE status = 'dead' AND created_at < now() - ($1 * interval '1 day')`,
      [days],
    );
    console.log(`deleted ${count} row(s)`);
  }
} finally {
  await client.end();
}
