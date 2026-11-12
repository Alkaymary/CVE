import type { SyncRunEntity } from '../entities/sync-run.entity';

export const SYNC_STARTED = 'sync.started';
export const SYNC_SUCCEEDED = 'sync.succeeded';
export const SYNC_FAILED = 'sync.failed';
export const AUTH_LOGIN = 'auth.login';
export const USER_CREATED = 'user.created';

export const OPERATIONAL_EVENTS = [
  SYNC_STARTED, SYNC_SUCCEEDED, SYNC_FAILED, AUTH_LOGIN,
  USER_CREATED,
] as const;

/** Deliberate allowlists: never include run errors/meta, credentials or sessions. */
export function toSyncEvent(run: SyncRunEntity) {
  return {
    runId: run.id, source: run.source, kind: run.kind, status: run.status,
    startedAt: run.startedAt.toISOString(),
    finishedAt: run.finishedAt?.toISOString() ?? null,
    processed: run.processed, added: run.added, updated: run.updated,
  };
}

export function toUserEvent(user: { id: number; username: string; role: string; isActive: boolean; realm?: string }) {
  return {
    userId: user.id,
    username: user.username,
    role: user.role,
    isActive: user.isActive,
    realm: user.realm ?? 'app',
  };
}
