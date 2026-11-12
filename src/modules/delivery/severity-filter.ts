export const SUBSCRIPTION_SEVERITIES = ['critical', 'high', 'medium', 'low'] as const;

export type SubscriptionSeverity = (typeof SUBSCRIPTION_SEVERITIES)[number];

/** Keeps only the four known levels, lowercased, without duplicates. */
export function normalizeSeverities(input: unknown): SubscriptionSeverity[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<SubscriptionSeverity>();
  for (const value of input) {
    const raw = typeof value === 'string' ? value.trim().toLowerCase() : '';
    const severity = raw === 'moderate' ? 'medium' : raw;
    if ((SUBSCRIPTION_SEVERITIES as readonly string[]).includes(severity)) {
      seen.add(severity as SubscriptionSeverity);
    }
  }
  return [...seen];
}

/**
 * A severity filter applies only to events that carry a severity string.
 *
 * Asset, finding and sync events have no severity, so a filter must never hide them.
 * An advisory whose severity is missing is also allowed: dropping it would silently
 * hide a real advisory the operator never chose to exclude.
 */
export function severityMatches(filter: unknown, payload: Record<string, unknown>): boolean {
  const allowed = Array.isArray(filter) ? filter : [];
  if (!allowed.length) return true;
  const raw = payload.severity;
  if (typeof raw !== 'string' || !raw.trim()) return true;
  const severity = raw.trim().toLowerCase() === 'moderate' ? 'medium' : raw.trim().toLowerCase();
  return allowed.includes(severity);
}
