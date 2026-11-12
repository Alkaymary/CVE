/**
 * Route prefixes that return rows owned by one department (ADR-0015).
 *
 * A platform administrator may read them only with an approved, unexpired
 * break-glass grant for the selected department. Control-plane routes
 * (workspaces, users, audit, sync, corpus, settings) are deliberately absent:
 * they are the operator's own surface and contain no department assets.
 */
export const TENANT_DATA_PREFIXES = [
  '/api/assets',
  '/api/asset',
  '/api/asset-vulns',
  '/api/projects',
  '/api/topology',
  '/api/exposure',
  '/api/diagrams',
  '/api/reports',
  '/api/ai',
  '/api/delivery',
] as const;

export function isTenantDataPath(path: string): boolean {
  const clean = path.split('?')[0];
  return TENANT_DATA_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(`${prefix}/`));
}
