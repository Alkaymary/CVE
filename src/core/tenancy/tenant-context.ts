import { AsyncLocalStorage } from 'node:async_hooks';
import { DataSource } from 'typeorm';

/** The department a request (or job) is acting inside. */
export interface TenantStore {
  workspaceId: number;
  dataSource: DataSource;
}

/**
 * One frame per request or job. The frame is opened before any guard runs and the
 * guard only fills `current`, so the binding is seen by everything the request
 * awaits and by nothing else. Writing to the ambient async context (`enterWith`)
 * instead reached only the first request after boot and could leak across requests.
 */
interface TenantFrame {
  current?: TenantStore;
}

const storage = new AsyncLocalStorage<TenantFrame>();

/** Opens an empty frame around one request. Installed as middleware, before guards. */
export function openTenantFrame<T>(work: () => T): T {
  return storage.run({}, work);
}

/** Binds the department of the request that is running. Requires an open frame. */
export function bindTenant(store: TenantStore): void {
  const frame = storage.getStore();
  if (!frame) {
    throw new Error('Tenant binding needs a request frame; TenantFrameMiddleware is not installed');
  }
  frame.current = store;
}

/** Runs a callback inside a tenant context (background jobs, migration tools). */
export function runWithTenant<T>(store: TenantStore, work: () => Promise<T>): Promise<T> {
  return storage.run({ current: store }, work);
}

export function currentTenant(): TenantStore | undefined {
  return storage.getStore()?.current;
}
