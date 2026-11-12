/**
 * Fine-grained permission catalog and role presets.
 *
 * Enforcement model:
 * - `admin` always receives the whole catalog (and bypasses asset scoping).
 * - Other accounts use their explicit `permissions` array when it is not empty;
 *   an empty array falls back to the role preset so accounts created before
 *   this feature keep their previous capability set.
 */
export const PERMISSION_KEYS = [
  'assets:view',
  'assets:create',
  'assets:update',
  'assets:delete',
  'assets:export',
  'projects:view',
  'projects:manage',
  'findings:view',
  'findings:update',
  'technology:view',
  'technology:detect',
  'topology:view',
  'topology:manage',
  'cves:view',
  'sync:view',
  'sync:manage',
  'integrations:view',
  'integrations:manage',
  'reports:view',
  'reports:export',
  'audit:view',
  'audit:export',
  'audit:global',
  'ai:use',
  'settings:view',
  'settings:manage',
  'users:manage',
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export interface PermissionDescriptor {
  key: PermissionKey;
  group: string;
  label: string;
  description: string;
}

export const PERMISSION_CATALOG: PermissionDescriptor[] = [
  { key: 'assets:view', group: 'assets', label: 'View assets', description: 'Read the assets inside the account scope.' },
  { key: 'assets:create', group: 'assets', label: 'Create assets', description: 'Add new assets to the inventory.' },
  { key: 'assets:update', group: 'assets', label: 'Update assets', description: 'Edit, suspend, resume, re-detect or re-match assets.' },
  { key: 'assets:delete', group: 'assets', label: 'Delete assets', description: 'Delete assets from the inventory.' },
  { key: 'assets:export', group: 'assets', label: 'Export assets', description: 'Export asset and finding data.' },
  { key: 'projects:view', group: 'projects', label: 'View projects', description: 'Read the projects inside the department.' },
  { key: 'projects:manage', group: 'projects', label: 'Manage projects', description: 'Create, edit, archive and delete projects, and assign assets to them.' },
  { key: 'findings:view', group: 'findings', label: 'View findings', description: 'Read findings and exposure data.' },
  { key: 'findings:update', group: 'findings', label: 'Update findings', description: 'Change finding status and triage notes.' },
  { key: 'technology:view', group: 'technology', label: 'View technologies', description: 'Read detected technologies and versions.' },
  { key: 'technology:detect', group: 'technology', label: 'Run detection', description: 'Run technology detection and version matching.' },
  { key: 'topology:view', group: 'topology', label: 'View topology', description: 'Read containers, services, tasks and diagrams.' },
  { key: 'topology:manage', group: 'topology', label: 'Manage topology', description: 'Create, edit, assign and order topology nodes.' },
  { key: 'cves:view', group: 'intelligence', label: 'View vulnerability database', description: 'Read the advisory corpus.' },
  { key: 'sync:view', group: 'intelligence', label: 'View synchronization', description: 'Read feed synchronization runs and status.' },
  { key: 'sync:manage', group: 'intelligence', label: 'Run synchronization', description: 'Trigger and cancel feed synchronization.' },
  { key: 'integrations:view', group: 'integrations', label: 'View integrations', description: 'Read this department’s outbound channels (email, webhook, Telegram) and transport posture.' },
  { key: 'integrations:manage', group: 'integrations', label: 'Manage integrations', description: 'Create, edit, test and delete this department’s email, webhook and Telegram channels and named SMTP servers / bots. Platform-wide /api/delivery stays admin-only.' },
  { key: 'reports:view', group: 'reports', label: 'View reports', description: 'Open reports and exports.' },
  { key: 'reports:export', group: 'reports', label: 'Export reports', description: 'Generate and download report files.' },
  { key: 'audit:view', group: 'audit', label: 'View audit trail', description: 'Read the append-only audit trail of the department.' },
  { key: 'audit:export', group: 'audit', label: 'Export evidence', description: 'Download an audit evidence pack for a period.' },
  { key: 'audit:global', group: 'audit', label: 'View global audit', description: 'Read every department in one trail. Each view is itself recorded.' },
  { key: 'ai:use', group: 'reports', label: 'Use AI analysis', description: 'Run DeepSeek analysis and AI deep scans.' },
  { key: 'settings:view', group: 'settings', label: 'View settings', description: 'Open the settings area.' },
  { key: 'settings:manage', group: 'settings', label: 'Manage settings', description: 'Change platform settings as an administrator, or own-department settings as a manager.' },
  { key: 'users:manage', group: 'users', label: 'Manage users', description: 'Create and govern sub-accounts and their scopes.' },
];

export const ROLE_PRESETS: Record<string, PermissionKey[]> = {
  viewer: [
    'assets:view',
    'projects:view',
    'findings:view',
    'technology:view',
    'topology:view',
    'cves:view',
    'sync:view',
    'integrations:view',
    'reports:view',
    'audit:view',
    'settings:view',
  ],
  analyst: [
    'assets:view',
    'assets:create',
    'assets:update',
    'assets:delete',
    'assets:export',
    'projects:view',
    'projects:manage',
    'findings:view',
    'findings:update',
    'technology:view',
    'technology:detect',
    'topology:view',
    'topology:manage',
    'cves:view',
    'sync:view',
    'integrations:view',
    'reports:view',
    'reports:export',
    'audit:view',
    'ai:use',
    'settings:view',
  ],
  /** Department administrator: everything inside one department, including its people. */
  manager: [
    'assets:view',
    'assets:create',
    'assets:update',
    'assets:delete',
    'assets:export',
    'projects:view',
    'projects:manage',
    'findings:view',
    'findings:update',
    'technology:view',
    'technology:detect',
    'topology:view',
    'topology:manage',
    'cves:view',
    'sync:view',
    'integrations:view',
    'integrations:manage',
    'reports:view',
    'reports:export',
    'audit:view',
    'audit:export',
    'ai:use',
    'settings:view',
    'settings:manage',
    'users:manage',
  ],
  /** Read-only plus evidence export; never changes findings or accepts risk. */
  auditor: [
    'assets:view',
    'projects:view',
    'findings:view',
    'technology:view',
    'topology:view',
    'cves:view',
    'sync:view',
    'integrations:view',
    'reports:view',
    'reports:export',
    'audit:view',
    'audit:export',
    'settings:view',
  ],
  admin: [...PERMISSION_KEYS],
};

export function isPermissionKey(value: string): value is PermissionKey {
  return (PERMISSION_KEYS as readonly string[]).includes(value);
}

/** Effective permissions for a user row or a request user. */
export function effectivePermissions(user: {
  role?: string | null;
  permissions?: string[] | null;
}): string[] {
  if (user.role === 'admin') return ['*'];
  const explicit = Array.isArray(user.permissions) ? user.permissions.filter(Boolean) : [];
  if (explicit.length) return explicit;
  return ROLE_PRESETS[user.role || 'viewer'] || ROLE_PRESETS.viewer;
}

export function hasPermission(
  user: { role?: string | null; permissions?: string[] | null },
  permission: string,
): boolean {
  const granted = effectivePermissions(user);
  return granted.includes('*') || granted.includes(permission);
}
