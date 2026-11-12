/**
 * Tables that live inside a department schema (`ws_<id>`).
 *
 * The control database keeps identity (users, memberships, workspaces), the
 * audit trail and the global vulnerability corpus. Everything here is copied
 * per department with `CREATE TABLE ... (LIKE public.<table> INCLUDING ALL)`.
 */
export const TENANT_TABLES = [
  'projects',
  'project_folders',
  'project_documents',
  'project_alerts',
  'people',
  'project_owners',
  'project_members',
  'project_agenda_items',
  'project_agenda_item_assignees',
  'project_agenda_item_assets',
  'project_agenda_messages',
  'project_agenda_message_files',
  'project_agenda_events',
  'project_assessments',
  'project_assessment_assets',
  'project_assessment_assessors',
  'report_exports',
  'assets',
  'project_assets',
  'asset_techs',
  'asset_detection_runs',
  'asset_tech_observations',
  'asset_vulns',
  'asset_activity',
  'containers',
  'services',
  'tasks',
  'topo_edges',
  'diagrams',
  'diagram_views',
  'topology_canvas_items',
  'topology_canvas_groups',
  'topology_canvas_settings',
] as const;

/** Tables that reference a parent instead of carrying `workspace_id`. */
export const CHILD_TENANT_TABLES: Record<string, string> = {
  project_agenda_messages: `SELECT c.* FROM public.project_agenda_messages c
    JOIN public.project_agenda_items i ON i.id = c.item_id
    WHERE i.workspace_id = $1`,
  project_agenda_message_files: `SELECT c.* FROM public.project_agenda_message_files c
    JOIN public.project_agenda_messages m ON m.id = c.message_id
    JOIN public.project_agenda_items i ON i.id = m.item_id
    WHERE i.workspace_id = $1`,
  project_agenda_events: `SELECT c.* FROM public.project_agenda_events c
    JOIN public.project_agenda_items i ON i.id = c.item_id
    WHERE i.workspace_id = $1`,
  project_agenda_item_assignees: `SELECT c.* FROM public.project_agenda_item_assignees c
    JOIN public.project_agenda_items i ON i.id = c.item_id
    WHERE i.workspace_id = $1`,
  project_agenda_item_assets: `SELECT c.* FROM public.project_agenda_item_assets c
    JOIN public.project_agenda_items i ON i.id = c.item_id
    WHERE i.workspace_id = $1`,
  project_assessment_assets: `SELECT c.* FROM public.project_assessment_assets c
    JOIN public.project_assessments a ON a.id = c.assessment_id
    WHERE a.workspace_id = $1`,
  project_assessment_assessors: `SELECT c.* FROM public.project_assessment_assessors c
    JOIN public.project_assessments a ON a.id = c.assessment_id
    WHERE a.workspace_id = $1`,
  project_assets: `SELECT c.* FROM public.project_assets c
    JOIN public.projects p ON p.id = c.project_id
    WHERE p.workspace_id = $1`,
  asset_detection_runs: 'SELECT c.* FROM public.asset_detection_runs c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1',
  asset_tech_observations: 'SELECT c.* FROM public.asset_tech_observations c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1',
  asset_techs: 'SELECT c.* FROM public.asset_techs c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1',
  asset_vulns: 'SELECT c.* FROM public.asset_vulns c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1',
  asset_activity: 'SELECT c.* FROM public.asset_activity c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1',
  diagram_views: 'SELECT c.* FROM public.diagram_views c JOIN public.diagrams d ON d.id = c.diagram_id WHERE d.workspace_id = $1',
  topo_edges: `SELECT e.* FROM public.topo_edges e
    JOIN public.containers c ON c.id = e.parent_id OR c.id = e.child_id
    WHERE c.workspace_id = $1`,
};

export function schemaNameFor(workspaceId: number): string {
  if (!Number.isInteger(workspaceId) || workspaceId <= 0) {
    throw new Error('A workspace id must be a positive integer');
  }
  return `ws_${workspaceId}`;
}
