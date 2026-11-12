import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { DataSource } from 'typeorm';
import { AppliedMigration, baselineNames, buildPlan, MigrationFile } from './migration-plan';

/**
 * Applies `scripts/migrate-*.sql` in the order declared by `scripts/migrations.json`
 * and records what ran in `schema_migrations` (ADR-0035).
 *
 * Run inside the application container so it uses the same connection settings as
 * the app:
 *   docker compose exec -T app node dist/tools/migrate.js --status
 *
 * The database needs its base schema already; these files add to it, they do not
 * create the application tables from nothing.
 */

const LEDGER = 'schema_migrations';

const HELP = `Usage: node dist/tools/migrate.js [options]

  --status      Show applied and pending migrations, change nothing.
  --dry-run     Show what would run, in order, change nothing.
  --baseline    Record every listed migration as applied without running it.
                Only on an empty ledger, for a database whose schema is already
                current (the first run against an existing deployment).
  --through <f> With --baseline, record only entries up to and including <f>, so a
                migration added in the same release still runs afterwards.
  --dir <path>  Migrations folder (default: scripts).
  --help        This text.

Connection comes from DB_HOST, DB_PORT, DB_USER, DB_PASS and DB_NAME.`;

interface Options {
  dir: string;
  status: boolean;
  dryRun: boolean;
  baseline: boolean;
  through: string | null;
}

function parseArgs(argv: string[]): Options | 'help' {
  const options: Options = {
    dir: 'scripts',
    status: false,
    dryRun: false,
    baseline: false,
    through: null,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') return 'help';
    else if (arg === '--status') options.status = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--baseline') options.baseline = true;
    else if (arg === '--through') {
      const value = argv[index + 1];
      if (!value) throw new Error('--through needs a file name');
      options.through = value;
      index += 1;
    } else if (arg === '--dir') {
      const value = argv[index + 1];
      if (!value) throw new Error('--dir needs a path');
      options.dir = value;
      index += 1;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  if (options.through && !options.baseline) {
    throw new Error('--through is only meaningful with --baseline');
  }
  return options;
}

async function readManifest(dir: string): Promise<string[]> {
  const raw = await readFile(join(dir, 'migrations.json'), 'utf8');
  const parsed = JSON.parse(raw) as { order?: unknown };
  if (!Array.isArray(parsed.order) || parsed.order.some((entry) => typeof entry !== 'string')) {
    throw new Error(`${join(dir, 'migrations.json')} must contain an "order" array of file names`);
  }
  return parsed.order as string[];
}

async function readMigrations(dir: string): Promise<MigrationFile[]> {
  const names = (await readdir(dir))
    .filter((name) => /^migrate-.*\.sql$/.test(name))
    .sort();
  return Promise.all(
    names.map(async (name) => ({ name, sql: await readFile(join(dir, name), 'utf8') })),
  );
}

function connectionSettings(): {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
} {
  const port = Number(process.env.DB_PORT ?? '5432');
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`DB_PORT is not a valid port: ${process.env.DB_PORT ?? ''}`);
  }
  return {
    host: process.env.DB_HOST ?? 'localhost',
    port,
    username: process.env.DB_USER ?? 'cvem',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'cvem',
  };
}

function dataSourceFor(settings: ReturnType<typeof connectionSettings>): DataSource {
  return new DataSource({
    type: 'postgres',
    ...settings,
    entities: [],
    synchronize: false,
    logging: false,
  });
}

async function ensureLedger(db: DataSource): Promise<void> {
  await db.query(
    `CREATE TABLE IF NOT EXISTS ${LEDGER} (
       name text PRIMARY KEY,
       checksum text NOT NULL,
       applied_at timestamptz NOT NULL DEFAULT now(),
       duration_ms integer NOT NULL DEFAULT 0
     )`,
  );
}

async function record(
  db: DataSource,
  name: string,
  checksum: string,
  durationMs: number,
): Promise<void> {
  await db.query(
    `INSERT INTO ${LEDGER} (name, checksum, duration_ms) VALUES ($1, $2, $3)
     ON CONFLICT (name) DO NOTHING`,
    [name, checksum, durationMs],
  );
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (options === 'help') {
    console.log(HELP);
    return;
  }

  const dir = resolve(options.dir);
  const order = await readManifest(dir);
  const files = await readMigrations(dir);
  const settings = connectionSettings();
  const db = dataSourceFor(settings);

  console.log(`migrations ${dir}`);
  console.log(`database   postgres://${settings.host}:${settings.port}/${settings.database}`);

  await db.initialize();
  try {
    await ensureLedger(db);
    const applied = (await db.query(
      `SELECT name, checksum FROM ${LEDGER} ORDER BY applied_at`,
    )) as AppliedMigration[];
    const plan = buildPlan(files, order, applied);

    if (plan.problems.length > 0) {
      for (const problem of plan.problems) console.error(`PROBLEM: ${problem}`);
      console.error('Nothing was run. Fix the problems above first.');
      process.exitCode = 1;
      return;
    }

    if (options.status) {
      console.log(`applied ${plan.applied.length}  pending ${plan.pending.length}`);
      for (const step of plan.pending) console.log(`  pending  ${step.name}`);
      return;
    }

    if (options.dryRun) {
      if (plan.pending.length === 0) {
        console.log('up to date: nothing to apply');
        return;
      }
      for (const step of plan.pending) {
        console.log(`  would apply  ${step.name} (${step.sql.length} bytes)`);
      }
      return;
    }

    if (options.baseline) {
      if (plan.applied.length > 0) {
        throw new Error('--baseline needs an empty schema_migrations table; this one already has history');
      }
      const names = baselineNames(order, options.through);
      for (const name of names) {
        const checksum = plan.pending.find((step) => step.name === name)?.checksum;
        if (!checksum) throw new Error(`${name} is not part of the plan`);
        await record(db, name, checksum, 0);
      }
      console.log(
        `baselined ${names.length} migration(s) as applied without running them`
        + (options.through ? ` (through ${options.through})` : ''),
      );
      return;
    }

    if (plan.pending.length === 0) {
      console.log('up to date: nothing to apply');
      return;
    }
    for (const step of plan.pending) {
      const started = Date.now();
      try {
        await db.query(step.sql);
      } catch (error) {
        console.error(
          `FAILED ${step.name}: ${error instanceof Error ? error.message : String(error)}`,
        );
        console.error(
          'The file was not recorded. Correct the error and run again; these scripts are written to be re-runnable.',
        );
        process.exitCode = 1;
        return;
      }
      const duration = Date.now() - started;
      await record(db, step.name, step.checksum, duration);
      console.log(`applied ${step.name} (${duration} ms)`);
    }
  } finally {
    await db.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
