#!/usr/bin/env node
// Additive tenant merge (ADR-0036). Copies each department's authoritative `public`
// rows into its `ws_<id>` schema. Nothing is deleted and nothing is overwritten:
// rows already in the schema are left alone, and a finding/technology that both
// stores hold under different ids is matched on its natural key rather than its id.
//
// Dry-run is the default. `--apply` performs each insert inside its own transaction
// per table, so a failed copy leaves the department untouched.
//
// Usage:
//   node --env-file=.env scripts/merge-tenants.mjs            # dry run
//   node --env-file=.env scripts/merge-tenants.mjs --apply

import { Client } from 'pg';

const host = process.env.DB_HOST ?? 'localhost';
const port = Number(process.env.DB_PORT ?? '5432');
const user = process.env.DB_USER ?? 'cvem';
const password = process.env.DB_PASS ?? '';
const database = process.env.DB_NAME ?? 'cvem';
const apply = process.argv.includes('--apply');

// Direct tables: the department is the row's own workspace_id; copied by id.
const DIRECT = [
  'assets', 'containers', 'services', 'tasks', 'diagrams',
  'topology_canvas_items', 'topology_canvas_groups',
  'projects', 'project_folders', 'project_documents', 'project_alerts',
  'people', 'project_agenda_items', 'project_assessments', 'report_exports',
];

// Child tables: no workspace_id of their own; the department is found through the
// parent named here. `c` is the child alias and the clause ends in a workspace
// filter, so `AND NOT EXISTS (...)` can be appended. Copied by id.
const CHILD = {
  project_owners: `public.project_owners c JOIN public.projects p ON p.id = c.project_id WHERE p.workspace_id = $1`,
  project_members: `public.project_members c JOIN public.projects p ON p.id = c.project_id WHERE p.workspace_id = $1`,
  project_assets: `public.project_assets c JOIN public.projects p ON p.id = c.project_id WHERE p.workspace_id = $1`,
  project_agenda_item_assignees: `public.project_agenda_item_assignees c JOIN public.project_agenda_items i ON i.id = c.item_id WHERE i.workspace_id = $1`,
  project_agenda_item_assets: `public.project_agenda_item_assets c JOIN public.project_agenda_items i ON i.id = c.item_id WHERE i.workspace_id = $1`,
  project_agenda_messages: `public.project_agenda_messages c JOIN public.project_agenda_items i ON i.id = c.item_id WHERE i.workspace_id = $1`,
  project_agenda_message_files: `public.project_agenda_message_files c JOIN public.project_agenda_messages m ON m.id = c.message_id JOIN public.project_agenda_items i ON i.id = m.item_id WHERE i.workspace_id = $1`,
  project_agenda_events: `public.project_agenda_events c JOIN public.project_agenda_items i ON i.id = c.item_id WHERE i.workspace_id = $1`,
  project_assessment_assets: `public.project_assessment_assets c JOIN public.project_assessments a ON a.id = c.assessment_id WHERE a.workspace_id = $1`,
  project_assessment_assessors: `public.project_assessment_assessors c JOIN public.project_assessments a ON a.id = c.assessment_id WHERE a.workspace_id = $1`,
  asset_detection_runs: `public.asset_detection_runs c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1`,
  asset_tech_observations: `public.asset_tech_observations c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1`,
  asset_activity: `public.asset_activity c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1`,
  diagram_views: `public.diagram_views c JOIN public.diagrams d ON d.id = c.diagram_id WHERE d.workspace_id = $1`,
};

const VULN_FROM = `public.asset_vulns v WHERE v.asset_id IN (SELECT a.id FROM public.assets a WHERE a.workspace_id = $1)`;
const TECH_FROM = `public.asset_techs t WHERE t.asset_id IN (SELECT a.id FROM public.assets a WHERE a.workspace_id = $1)`;

async function count(client, sql, params) {
  const { rows } = await client.query(sql, params);
  return rows[0].n;
}

async function schemaTableExists(client, schema, table) {
  const { rows } = await client.query(
    `SELECT 1 FROM information_schema.tables WHERE table_schema = $1 AND table_name = $2 LIMIT 1`,
    [schema, table],
  );
  return rows.length > 0;
}

async function countDirect(client, schema, table, deptId) {
  if (!(await schemaTableExists(client, schema, table))) {
    return count(client, `SELECT count(*)::int AS n FROM public.${table} p WHERE p.workspace_id = $1`, [deptId]);
  }
  return count(
    client,
    `SELECT count(*)::int AS n FROM public.${table} p
     WHERE p.workspace_id = $1
       AND NOT EXISTS (SELECT 1 FROM ${schema}.${table} s WHERE s.id = p.id)`,
    [deptId],
  );
}

async function countChild(client, schema, table, deptId) {
  if (!(await schemaTableExists(client, schema, table))) {
    return count(client, `SELECT count(*)::int AS n FROM ${CHILD[table]}`, [deptId]);
  }
  return count(
    client,
    `SELECT count(*)::int AS n FROM ${CHILD[table]}
       AND NOT EXISTS (SELECT 1 FROM ${schema}.${table} s WHERE s.id = c.id)`,
    [deptId],
  );
}

async function countVulns(client, schema, deptId) {
  if (!(await schemaTableExists(client, schema, 'asset_vulns'))) {
    return count(client, `SELECT count(*)::int AS n FROM ${VULN_FROM}`, [deptId]);
  }
  return count(
    client,
    `SELECT count(*)::int AS n FROM ${VULN_FROM}
       AND NOT EXISTS (SELECT 1 FROM ${schema}.asset_vulns s
         WHERE s.asset_id = v.asset_id AND s.cve_id = v.cve_id)`,
    [deptId],
  );
}

async function countTechs(client, schema, deptId) {
  if (!(await schemaTableExists(client, schema, 'asset_techs'))) {
    return count(client, `SELECT count(*)::int AS n FROM ${TECH_FROM}`, [deptId]);
  }
  return count(
    client,
    `SELECT count(*)::int AS n FROM ${TECH_FROM}
       AND NOT EXISTS (SELECT 1 FROM ${schema}.asset_techs s
         WHERE s.asset_id = t.asset_id AND s.vendor = t.vendor AND s.product = t.product)`,
    [deptId],
  );
}

async function insertDirect(client, schema, table, deptId) {
  await client.query(
    `INSERT INTO ${schema}.${table} SELECT p.* FROM public.${table} p
     WHERE p.workspace_id = $1
       AND NOT EXISTS (SELECT 1 FROM ${schema}.${table} s WHERE s.id = p.id)`,
    [deptId],
  );
}

async function insertChild(client, schema, table, deptId) {
  await client.query(
    `INSERT INTO ${schema}.${table} SELECT c.* FROM ${CHILD[table]}
       AND NOT EXISTS (SELECT 1 FROM ${schema}.${table} s WHERE s.id = c.id)`,
    [deptId],
  );
}

async function insertVulns(client, schema, deptId) {
  await client.query(
    `INSERT INTO ${schema}.asset_vulns SELECT v.* FROM ${VULN_FROM}
       AND NOT EXISTS (SELECT 1 FROM ${schema}.asset_vulns s
         WHERE s.asset_id = v.asset_id AND s.cve_id = v.cve_id)`,
    [deptId],
  );
}

async function insertTechs(client, schema, deptId) {
  await client.query(
    `INSERT INTO ${schema}.asset_techs SELECT t.* FROM ${TECH_FROM}
       AND NOT EXISTS (SELECT 1 FROM ${schema}.asset_techs s
         WHERE s.asset_id = t.asset_id AND s.vendor = t.vendor AND s.product = t.product)`,
    [deptId],
  );
}

function pad(value, width) {
  return String(value ?? '-').padStart(width);
}

async function ensureSchemaTable(client, schema, table) {
  // Some tenant tables were added to `public` by a migration that ran after the
  // schemas were provisioned, so a schema can lack the table entirely. Clone the
  // structure (defaults, indexes, constraints) before copying rows into it.
  await client.query(
    `CREATE TABLE IF NOT EXISTS ${schema}.${table} (LIKE public.${table} INCLUDING ALL)`,
  );
}

async function runStep(client, schema, deptId, label, countFn, insertFn) {
  const missing = await countFn(client, schema, deptId);
  console.log(`${label.padEnd(26)} ${pad(missing, 8)}`);
  if (apply && missing > 0) {
    await ensureSchemaTable(client, schema, label);
    await client.query('BEGIN');
    try {
      await insertFn(client, schema, deptId);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  }
  return missing;
}

async function main() {
  const client = new Client({ host, port, user, password, database });
  await client.connect();
  try {
    const workspaces = await client.query(
      'SELECT id, schema_name FROM workspaces WHERE schema_name IS NOT NULL ORDER BY id',
    );
    for (const ws of workspaces.rows) {
      const schema = ws.schema_name;
      let total = 0;
      console.log(`\n== department ${ws.id} (${schema}) ${apply ? 'APPLY' : 'DRY-RUN'} ==`);
      console.log(`${'table'.padEnd(26)} ${pad('missing', 8)}`);
      for (const table of DIRECT) {
        total += await runStep(
          client, schema, ws.id, table,
          (c, s, d) => countDirect(c, s, table, d),
          (c, s, d) => insertDirect(c, s, table, d),
        );
      }
      for (const table of Object.keys(CHILD)) {
        total += await runStep(
          client, schema, ws.id, table,
          (c, s, d) => countChild(c, s, table, d),
          (c, s, d) => insertChild(c, s, table, d),
        );
      }
      total += await runStep(client, schema, ws.id, 'asset_vulns', countVulns, insertVulns);
      total += await runStep(client, schema, ws.id, 'asset_techs', countTechs, insertTechs);
      console.log(`total missing: ${total}`);
    }
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
