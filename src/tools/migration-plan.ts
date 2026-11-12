import { createHash } from 'node:crypto';

/**
 * Planning for `scripts/migrate-*.sql` (ADR-0035).
 *
 * Kept free of database and filesystem access so the decisions that matter —
 * which file runs next, and whether the folder still matches the ledger — are
 * unit-testable.
 */

export interface MigrationFile {
  name: string;
  sql: string;
}

export interface AppliedMigration {
  name: string;
  checksum: string;
}

export interface PlannedStep {
  name: string;
  sql: string;
  checksum: string;
}

export interface MigrationPlan {
  /** Files to run, in the manifest order. */
  pending: PlannedStep[];
  /** Applied files whose contents still match the recorded checksum. */
  applied: string[];
  /** Conditions that must stop the run. Empty means the plan is safe. */
  problems: string[];
}

/**
 * Line endings and a byte-order mark must not look like an edit: the same file
 * checked out on Windows and Linux has to produce the same checksum.
 */
export function normaliseSql(sql: string): string {
  return sql.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trimEnd();
}

export function migrationChecksum(sql: string): string {
  return createHash('sha256').update(normaliseSql(sql), 'utf8').digest('hex');
}

/**
 * Which entries a baseline records as already applied.
 *
 * Without `through` it records everything listed, which is only honest for a
 * database that is current through the newest file. With `through`, it records the
 * history up to that file and leaves later entries pending, so a migration added in
 * the same release still runs afterwards.
 */
export function baselineNames(order: string[], through: string | null): string[] {
  if (!through) return [...order];
  const index = order.indexOf(through);
  if (index < 0) {
    throw new Error(`--through ${through} is not listed in scripts/migrations.json`);
  }
  return order.slice(0, index + 1);
}

export function buildPlan(
  files: MigrationFile[],
  order: string[],
  applied: AppliedMigration[],
): MigrationPlan {
  const problems: string[] = [];
  const onDisk = new Map(files.map((file) => [file.name, file]));
  const recorded = new Map(applied.map((row) => [row.name, row.checksum]));

  const seen = new Set<string>();
  for (const name of order) {
    if (seen.has(name)) {
      problems.push(`${name} is listed more than once in scripts/migrations.json`);
    }
    seen.add(name);
    if (!onDisk.has(name)) {
      problems.push(`${name} is listed in scripts/migrations.json but has no matching file`);
    }
  }

  for (const file of files) {
    if (!seen.has(file.name)) {
      problems.push(
        `${file.name} exists in the migrations folder but is not listed in scripts/migrations.json `
        + '— add it in dependency order so it is never skipped silently',
      );
    }
  }

  const verifiedApplied: string[] = [];
  for (const row of applied) {
    const file = onDisk.get(row.name);
    if (!file) {
      problems.push(
        `${row.name} was recorded as applied but its file is gone `
        + '— restore the file or record the removal deliberately',
      );
      continue;
    }
    if (migrationChecksum(file.sql) !== row.checksum) {
      problems.push(
        `${row.name} changed after it was applied (checksum differs) `
        + '— add a new migration instead of editing an applied one',
      );
      continue;
    }
    verifiedApplied.push(row.name);
  }

  const pending = order
    .filter((name) => !recorded.has(name))
    .map((name) => onDisk.get(name))
    .filter((file): file is MigrationFile => Boolean(file))
    .map((file) => ({
      name: file.name,
      sql: file.sql,
      checksum: migrationChecksum(file.sql),
    }));

  return { pending, applied: verifiedApplied, problems };
}
