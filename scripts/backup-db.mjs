#!/usr/bin/env node
// Full logical backup of the CVEM database, produced inside the db container and
// copied out with `docker cp`, so the dump bytes never pass through a text pipe.
//
// Usage:
//   node scripts/backup-db.mjs [outDir]
//
// Restore is deliberately not scripted — it is a destructive, deliberate act. See
// the "Backups" section of README.md for the pg_restore command and its checks.

import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.argv[2] ?? 'backups';
const dbName = process.env.DB_NAME ?? 'cvem';
const dbUser = process.env.DB_USER ?? 'cvem';
const service = process.env.BACKUP_DB_SERVICE ?? 'db';
const container = process.env.BACKUP_DB_CONTAINER ?? 'cvem-db';

const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
const remote = `/tmp/cvem-${stamp}.dump`;
const local = join(outDir, `cvem-${stamp}.dump`);

mkdirSync(outDir, { recursive: true });

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: 'inherit' });
}

run('docker', ['compose', 'exec', '-T', service, 'pg_dump', '-U', dbUser, '-d', dbName, '-Fc', '-f', remote]);
run('docker', ['cp', `${container}:${remote}`, local]);
run('docker', ['compose', 'exec', '-T', service, 'sh', '-c', `rm -f ${remote}`]);

console.log(`backup written: ${local} (${statSync(local).size} bytes)`);
