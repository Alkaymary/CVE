/**
 * One-off repair for the duplicate rows the un-deduped NVD ingest left behind,
 * then installs the dedup_key columns and their unique indexes.
 *
 * Existing rows predate the dedup_key column, so they must be backfilled before
 * the unique indexes can be created. TypeORM `synchronize` cannot do this: it
 * only adds a NOT NULL column with no default, which fails on 3.2M existing
 * rows.
 *
 * Usage: node scripts/repair-dedup.js
 * Idempotent -- safe to re-run.
 */
const { Client } = require('pg');

const CPE_COLS = [
  'part', 'vendor', 'product', 'version',
  'version_start_including', 'version_start_excluding',
  'version_end_including', 'version_end_excluding', 'vulnerable',
];

/** Mirrors cpeIdentity() in src/modules/nvd/nvd.mapper.ts. */
function cpeIdentity(row) {
  const fields = [
    row.part ?? '', row.vendor ?? '', row.product ?? '', row.version ?? '',
    row.version_start_including ?? '', row.version_start_excluding ?? '',
    row.version_end_including ?? '', row.version_end_excluding ?? '',
    row.vulnerable == null ? '' : String(row.vulnerable),
  ];
  return require('crypto').createHash('sha256').update(fields.join('\u0000')).digest('hex');
}

/** Mirrors referenceIdentity() in src/modules/nvd/nvd.mapper.ts. */
function referenceIdentity(row) {
  const fields = [row.source ?? '', row.url ?? ''];
  return require('crypto').createHash('sha256').update(fields.join('\u0000')).digest('hex');
}

(async () => {
  const c = new Client({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER ?? 'cvem',
    password: process.env.DB_PASS ?? 'cvem',
    database: process.env.DB_NAME ?? 'cvem',
  });
  await c.connect();
  console.log('connected');

  // ---- 1. drop the unique indexes if a previous run created them ----------
  await c.query('DROP INDEX IF EXISTS ux_cpes_cve_dedup');
  await c.query('DROP INDEX IF EXISTS ux_references_cve_dedup');
  console.log('cleared old unique indexes');

  // ---- 2. add dedup_key as nullable first, backfill, then enforce -------
  // "references" is a reserved word, so it must always be quoted.
  await c.query('ALTER TABLE cpes ADD COLUMN IF NOT EXISTS dedup_key varchar(64)');
  await c.query('ALTER TABLE "references" ADD COLUMN IF NOT EXISTS dedup_key varchar(64)');
  console.log('dedup_key columns present');

  // ---- 3. backfill --------------------------------------------------------
  let res = await c.query(`SELECT id, ${CPE_COLS.join(', ')} FROM cpes WHERE dedup_key IS NULL`);
  console.log('cpes to backfill:', res.rows.length);
  await backfill(c, 'cpes', res.rows, cpeIdentity);

  res = await c.query('SELECT id, url, source FROM "references" WHERE dedup_key IS NULL');
  console.log('references to backfill:', res.rows.length);
  await backfill(c, 'references', res.rows, referenceIdentity);

  // ---- 4. delete duplicate rows, keeping the lowest id -------------------
  const dups = await c.query(`
    DELETE FROM cpes WHERE id IN (
      SELECT id FROM (
        SELECT id, row_number() OVER (
          PARTITION BY cve_id, dedup_key ORDER BY id) AS rn
        FROM cpes) t WHERE rn > 1)
  `);
  console.log('duplicate cpes removed:', dups.rowCount);

  const refDups = await c.query(`
    DELETE FROM "references" WHERE id IN (
      SELECT id FROM (
        SELECT id, row_number() OVER (
          PARTITION BY cve_id, dedup_key ORDER BY id) AS rn
        FROM "references") t WHERE rn > 1)
  `);
  console.log('duplicate references removed:', refDups.rowCount);

  // asset_vulns is intentionally NOT touched. Unlike cpes/references its
  // rows carry mutable triage state (status, notes) set by humans, so
  // collapsing rows there could discard review work. It already carries
  // @Unique(['assetId','cveId']) and audits clean.

  // ---- 5. enforce NOT NULL + unique indexes ------------------------------
  await c.query('ALTER TABLE cpes ALTER COLUMN dedup_key SET NOT NULL');
  await c.query('ALTER TABLE "references" ALTER COLUMN dedup_key SET NOT NULL');
  await c.query('CREATE UNIQUE INDEX ux_cpes_cve_dedup ON cpes (cve_id, dedup_key)');
  await c.query('CREATE UNIQUE INDEX ux_references_cve_dedup ON "references" (cve_id, dedup_key)');
  console.log('unique indexes created');

  // ---- 6. verify ---------------------------------------------------------
  const v = await c.query(`
    SELECT
      (SELECT count(*) FROM cves)::int                                        AS cves,
      (SELECT count(*) FROM cpes)::int                                         AS cpes,
      (SELECT count(*) FROM cpes WHERE dedup_key IS NULL)::int                 AS cpes_null,
      (SELECT count(*) FROM (
         SELECT 1 FROM cpes GROUP BY cve_id, dedup_key HAVING count(*) > 1) x) AS cpes_dup,
      (SELECT count(*) FROM "references")::int                                AS refs,
      (SELECT count(*) FROM (
         SELECT 1 FROM "references" GROUP BY cve_id, dedup_key
         HAVING count(*) > 1) y)                                              AS refs_dup
  `);
  console.table(v.rows);

  const bad = v.rows[0].cpes_null + v.rows[0].cpes_dup + v.rows[0].refs_dup;
  if (bad > 0) {
    console.error('FAILED: duplicates or null keys remain');
    process.exit(1);
  }
  console.log('OK: dedup repair complete');
  await c.end();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });

/** `references` is a reserved word and must be quoted in every statement. */
function sqlTable(table) {
  return table === 'references' ? '"references"' : table;
}

async function backfill(c, table, rows, identity) {
  if (rows.length === 0) return;
  const t = sqlTable(table);
  const CHUNK = 1000;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const values = rows.slice(i, i + CHUNK);
    const cases = values.map((r) => `WHEN ${r.id} THEN '${identity(r)}'`).join(' ');
    await c.query(
      `UPDATE ${t} SET dedup_key = CASE id ${cases} END WHERE id IN (${values.map((r) => r.id).join(',')})`,
    );
    if (i % 50000 === 0) console.log(`  ${table}: ${i}/${rows.length}`);
  }
}