import { AsyncLocalStorage } from 'node:async_hooks';

export interface AuditPending {
  action?: string;
  category?: string;
  severity?: string;
  source?: string;
  summary?: string | null;
  changes?: Array<Record<string, unknown>>;
  targetType?: string | null;
  targetId?: string | number | null;
  targetLabel?: string | null;
  reason?: string | null;
  outcome?: string;
  actorUserId?: number | null;
  actorUsername?: string;
  actorType?: string;
  workspaceId?: number | null;
  onBehalfOfUserId?: number | null;
}

export interface AuditContextState {
  /** One id per HTTP request; every row produced by it shares the value. */
  requestId: string;
  /** Set once a domain service has written the canonical event for this request. */
  domainAudited: boolean;
  /** Domain fields merged into the HTTP envelope at commit time (ADR-0030). */
  pending: AuditPending;
}

const storage = new AsyncLocalStorage<AuditContextState>();

export function runAuditContext<T>(state: AuditContextState, next: () => T): T {
  return storage.run({ ...state, pending: state.pending ?? {} }, next);
}

export function currentAuditContext(): AuditContextState | undefined {
  return storage.getStore();
}

/**
 * Called after a service writes an audit event. It tells the HTTP interceptor
 * that this request already has its canonical entry, so no duplicate `http.*`
 * row is appended to the legacy chain.
 */
export function markDomainAudited(pending?: AuditPending): void {
  const state = storage.getStore();
  if (!state) return;
  state.domainAudited = true;
  if (pending) state.pending = { ...state.pending, ...pending };
}
