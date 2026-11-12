#!/usr/bin/env node
// Read-only reconciliation report for the tenant data split (ADR-0032 open work,
// item 1). For every department with a `ws_<id>` schema it prints, per tenant table,
// how many of THIS department's rows live in `public`, how many in the schema, and
// how many are shared or unique to one side by primary key. "This department's" is
// the filter the application's routing would apply: a direct `workspace_id`, or the
// parent join for child tables. Runs only SELECTs and COUNTs; it writes nothing.
//
// The table list and child joins mirror src/core/tenancy/tenant-tables.ts — keep
// both in sync when a tenant table is added.
//
// Usage:
//   node --env-file=.env scripts/reconcile-tenants.mjs   # with DB_PORT set to the
//                                                        # published port on the host

import { Client } from 'pg';

const host = process.env.DB_HOST ?? 'localhost';
const port = Number(process.env.DB_PORT ?? '5432');
const user = process.env.DB_USER ?? 'cvem';
const password = process.env.DB_PASS ?? '';
const database = process.env.DB_NAME ?? 'cvem';

const TENANT_TABLES = [
  'projects', 'project_folders', 'project_documents', 'project_alerts', 'people',
  'project_owners', 'project_members', 'project_agenda_items',
  'project_agenda_item_assignees', 'project_agenda_item_assets',
  'project_agenda_messages', 'project_agenda_message_files', 'project_agenda_events',
  'project_assessments', 'project_assessment_assets', 'project_assessment_assessors',
  'report_exports', 'assets', 'project_assets', 'asset_techs', 'asset_detection_runs',
  'asset_tech_observations', 'asset_vulns', 'asset_activity', 'containers', 'services',
  'tasks', 'topo_edges', 'diagrams', 'diagram_views', 'topology_canvas_items',
  'topology_canvas_groups', 'topology_canvas_settings',
];

// Child tables carry no workspace_id of their own; the department is found through
// the parent named here. The child is always aliased `c` and ends in a workspace
// filter, so the script can append `AND EXISTS (...)` for the shared-id split.
// `topo_edges` is intentionally absent: its src/dst are polymorphic, so attributing
// an edge to one department needs kind-aware resolution, which the report does not
// guess at.
const CHILD_FROM = {
  project_agenda_messages: `public.project_agenda_messages c JOIN public.project_agenda_items i ON i.id = c.item_id WHERE i.workspace_id = $1`,
  project_agenda_message_files: `public.project_agenda_message_files c JOIN public.project_agenda_messages m ON m.id = c.message_id JOIN public.project_agenda_items i ON i.id = m.item_id WHERE i.workspace_id = $1`,
  project_agenda_events: `public.project_agenda_events c JOIN public.project_agenda_items i ON i.id = c.item_id WHERE i.workspace_id = $1`,
  project_agenda_item_assignees: `public.project_agenda_item_assignees c JOIN public.project_agenda_items i ON i.id = c.item_id WHERE i.workspace_id = $1`,
  project_agenda_item_assets: `public.project_agenda_item_assets c JOIN public.project_agenda_items i ON i.id = c.item_id WHERE i.workspace_id = $1`,
  project_assessment_assets: `public.project_assessment_assets c JOIN public.project_assessments a ON a.id = c.assessment_id WHERE a.workspace_id = $1`,
  project_assessment_assessors: `public.project_assessment_assessors c JOIN public.project_assessments a ON a.id = c.assessment_id WHERE a.workspace_id = $1`,
  project_assets: `public.project_assets c JOIN public.projects p ON p.id = c.project_id WHERE p.workspace_id = $1`,
  asset_detection_runs: `public.asset_detection_runs c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1`,
  asset_tech_observations: `public.asset_tech_observations c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1`,
  asset_techs: `public.asset_techs c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1`,
  asset_vulns: `public.asset_vulns c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1`,
  asset_activity: `public.asset_activity c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1`,
  diagram_views: `public.diagram_views c JOIN public.diagrams d ON d.id = c.diagram_id WHERE d.workspace_id = $1`,
};

async function columnExists(client, schema, table, column) {
  const { rows } = await client.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema = $1 AND table_name = $2 AND column_name = $3 LIMIT 1`,
    [schema, table, column],
  );
  return rows.length > 0;
}

async function tableExists(client, schema, table) {
  const { rows } = await client.query(
    `SELECT 1 FROM information_schema.tables
     WHERE table_schema = $1 AND table_name = $2 LIMIT 1`,
    [schema, table],
  );
  return rows.length > 0;
}

async function reconcileTable(client, schema, table, deptId) {
  const pubExists = await tableExists(client, 'public', table);
  const schExists = await tableExists(client, schema, table);

  const isChild = Object.hasOwn(CHILD_FROM, table);
  const hasWsId = pubExists ? await columnExists(client, 'public', table, 'workspace_id') : false;

  let publicCount = null;
  if (isChild) {
    const { rows } = await client.query(`SELECT count(*)::int AS n FROM ${CHILD_FROM[table]}`, [deptId]);
    publicCount = rows[0].n;
  } else if (hasWsId) {
    const { rows } = await client.query(
      `SELECT count(*)::int AS n FROM public.${table} WHERE workspace_id = $1`,
      [deptId],
    );
    publicCount = rows[0].n;
  }

  const schemaCount = schExists
    ? (await client.query(`SELECT count(*)::int AS n FROM ${schema}.${table}`)).rows[0].n
    : null;

  let shared = null;
  let publicOnly = null;
  let schemaOnly = null;

  const hasId = pubExists && schExists ? await columnExists(client, 'public', table, 'id') : false;
  const attributable = (isChild || hasWsId) && publicCount !== null && hasId;
  if (attributable) {
    const existsClause = `EXISTS (SELECT 1 FROM ${schema}.${table} s WHERE s.id = ${isChild ? 'c.id' : 'p.id'})`;
    const sharedSql = isChild
      ? `SELECT count(*)::int AS n FROM ${CHILD_FROM[table]} AND ${existsClause}`
      : `SELECT count(*)::int AS n FROM public.${table} p WHERE p.workspace_id = $1 AND ${existsClause}`;
    const { rows } = await client.query(sharedSql, [deptId]);
    shared = rows[0].n;
    publicOnly = publicCount - shared;

    const schOnly = await client.query(
      `SELECT count(*)::int AS n FROM ${schema}.${table} s
       WHERE NOT EXISTS (SELECT 1 FROM public.${table} p WHERE p.id = s.id)`,
    );
    schemaOnly = schOnly.rows[0].n;
  }

  return { public: publicCount, schema: schemaCount, shared, public_only: publicOnly, schema_only: schemaOnly };
}

function pad(value, width) {
  const text = value === null ? '-' : String(value);
  return text.padStart(width);
}

async function main() {
  const client = new Client({ host, port, user, password, database });
  await client.connect();
  try {
    const workspaces = await client.query(
      'SELECT id, schema_name FROM workspaces WHERE schema_name IS NOT NULL ORDER BY id',
    );
    if (workspaces.rows.length === 0) {
      console.log('No department has a schema_name; nothing to reconcile.');
      return;
    }
    for (const ws of workspaces.rows) {
      console.log(`\n== department ${ws.id} (${ws.schema_name}) ==`);
      console.log(
        `${'table'.padEnd(28)} ${pad('public', 8)} ${pad('schema', 8)} ${pad('shared', 8)} ${pad('pub-only', 8)} ${pad('sch-only', 8)}`,
      );
      for (const table of TENANT_TABLES) {
        const counts = await reconcileTable(client, ws.schema_name, table, ws.id);
        console.log(
          `${table.padEnd(28)} ${pad(counts.public, 8)} ${pad(counts.schema, 8)} ${pad(counts.shared, 8)} ${pad(counts.public_only, 8)} ${pad(counts.schema_only, 8)}`,
        );
      }
    }
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
