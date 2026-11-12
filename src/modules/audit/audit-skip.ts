/**
 * High-frequency poll / status endpoints that must not inflate the audit trail.
 * Match on path only (query string ignored). Keep the list explicit — do not
 * use broad prefixes that would hide real operator actions.
 */
const SKIP_EXACT = new Set([
  '/api/cvefeed/runs',
  '/api/sync/status',
  '/api/sync/runs',
  '/api/redhat/runs',
  '/api/projects/alerts',
  '/api/cves',
  // Container probes run every 30 seconds; recording them would bury real activity.
  '/api/health',
  '/api/health/ready',
]);

/** True when this HTTP path should produce no audit_event / legacy dual-write. */
export function isAuditNoisePath(rawPath: string | null | undefined): boolean {
  const cut = String(rawPath ?? '').split('?')[0].trim();
  if (!cut) return false;
  const withSlash = cut.startsWith('/') ? cut : `/${cut}`;
  const normalized = withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : withSlash;
  return SKIP_EXACT.has(normalized);
}
