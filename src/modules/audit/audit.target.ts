import type { AuditCategory } from './audit.service';

export interface AuditableUser {
  id?: number;
  username?: string;
  workspaceId?: number | null;
}

export interface AuditableRequest {
  method?: string;
  originalUrl?: string;
  url?: string;
  ip?: string;
  body?: unknown;
  user?: AuditableUser;
  /** Correlation id assigned by `AuditContextMiddleware`. */
  auditRequestId?: string;
  headers?: Record<string, unknown>;
}

export interface Actor {
  id: number | null;
  username: string;
  workspaceId: number | null;
}

/** The part of a Nest execution/filter context this module needs. */
export interface RouteContext {
  getClass(): { name: string } | undefined;
  getHandler(): { name: string } | undefined;
}

/** `AuthController.login` becomes `auth.login`; the route stays readable. */
export function actionOf(context: RouteContext, method: string): string {
  const controller = context.getClass()?.name ?? '';
  const handler = context.getHandler()?.name ?? '';
  const scope = controller
    .replace(/Controller$/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
  if (!scope || !handler) return `http.${method.toLowerCase()}`;
  return `${scope}.${handler}`.slice(0, 64);
}

export function categoryOf(action: string, method: string): AuditCategory {
  if (action.split('.')[0] === 'auth') return 'auth';
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return 'read';
  return 'write';
}

/**
 * Exception filters receive an `ArgumentsHost` built from the raw request, so
 * Nest cannot name the controller or handler there. The route is still known,
 * and auth routes are the ones a failed call must stay attributable to, so they
 * are named from the path; everything else keeps the HTTP verb.
 */
export function actionFromRequest(context: RouteContext, req: AuditableRequest, method: string): string {
  const contextual = actionOf(context, method);
  if (!contextual.startsWith('http.')) return contextual;
  const path = String(req.originalUrl || req.url || '').split('?')[0];
  const auth = /^\/api\/auth\/(.+)$/.exec(path);
  if (auth) return `auth.${auth[1].replace(/\//g, '-')}`.slice(0, 64);
  return contextual;
}

/** `/api/assets/42/suspend` becomes (`asset`, `42`). */
export function targetOf(path: string): [string | null, string | null] {
  const parts = path.replace(/^\/api\//, '').split(/[?#]/)[0].split('/').filter(Boolean);
  if (!parts.length) return [null, null];
  const type = parts[0].replace(/s$/, '');
  const id = parts[1] && /^\d+$/.test(parts[1]) ? parts[1] : null;
  return [type || null, id];
}

/** True when `path` is this asset, not a longer id that happens to share a prefix. */
export function pathTouchesAsset(path: string, assetId: number): boolean {
  return new RegExp(`(?:^|/)assets/${assetId}(?:/|$|\\?)`).test(String(path || ''));
}

/**
 * The actor is the authenticated user, else the account the response just
 * signed in, else the username a login attempt supplied. A password or token is
 * never read.
 */
export function actorOf(req: AuditableRequest, result: unknown): Actor {
  const user = req.user;
  if (user?.id) {
    return { id: user.id, username: user.username ?? '', workspaceId: user.workspaceId ?? null };
  }
  const signedIn = result && typeof result === 'object' ? (result as { user?: AuditableUser }).user : undefined;
  if (signedIn?.id) {
    return {
      id: signedIn.id,
      username: signedIn.username ?? '',
      workspaceId: signedIn.workspaceId ?? null,
    };
  }
  const body = req.body && typeof req.body === 'object' ? (req.body as { username?: unknown }) : {};
  const attempted = typeof body.username === 'string' ? body.username.trim().slice(0, 32) : '';
  return { id: null, username: attempted, workspaceId: null };
}

export function statusOf(error: unknown): number {
  const candidate = error as { status?: unknown; statusCode?: unknown; getStatus?: () => number };
  if (typeof candidate?.getStatus === 'function') {
    const value = Number(candidate.getStatus());
    if (Number.isInteger(value)) return value;
  }
  const direct = Number(candidate?.status ?? candidate?.statusCode ?? 0);
  return Number.isInteger(direct) && direct >= 400 && direct <= 599 ? direct : 500;
}
