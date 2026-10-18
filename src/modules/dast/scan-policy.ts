import { ScanProfile } from './dast.types';

const MUTATING_PATH = /(?:^|\/)(?:logout|log-out|signout|sign-out|delete|remove|unsubscribe|checkout|payment|purchase|reset)(?:[/.;_-]|$)/i;
const MUTATING_QUERY = /^(?:action|do|operation|cmd)$/i;
const MUTATING_VALUE = /^(?:delete|remove|logout|unsubscribe|purchase|checkout|reset)$/i;

export function normalizedOrigin(raw: string): string {
  const url = new URL(raw);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Scan targets must be HTTP(S) URLs without credentials');
  return url.origin;
}

export class ScanPolicy {
  readonly origin: string;
  readonly includeRegex: string;
  constructor(readonly target: string, readonly profile: ScanProfile, allowedOrigins: string[]) {
    this.origin = normalizedOrigin(target);
    if (!allowedOrigins.includes(this.origin)) throw new Error('Target origin is not in DAST_ALLOWED_ORIGINS');
    if (!profile.scopePath.startsWith('/') || profile.scopePath.startsWith('//') || /[?#\\]/.test(profile.scopePath)) throw new Error('Invalid scope path');
    const path = profile.scopePath.replace(/\/$/, '');
    this.includeRegex = `${escapeRegex(this.origin)}${path ? `${escapeRegex(path)}(?:[/?].*)?` : '(?:/.*)?'}`;
    if (!this.allows(target)) throw new Error('The asset URL is outside the selected scope or is an excluded endpoint');
  }

  allows(raw: string): boolean {
    try {
      const url = new URL(raw);
      if (normalizedOrigin(raw) !== this.origin) return false;
      const path = decodeURIComponent(url.pathname);
      if (path.includes('\\') || /(?:^|\/)\.\.(?:\/|$)/.test(path)) return false;
      const base = this.profile.scopePath.replace(/\/$/, '');
      if (base && path !== base && !path.startsWith(`${base}/`)) return false;
      if (MUTATING_PATH.test(path)) return false;
      if (this.profile.excludedPaths.some((excluded) => path === excluded || path.startsWith(`${excluded.replace(/\/$/, '')}/`))) return false;
      for (const [key, value] of url.searchParams) if (MUTATING_QUERY.test(key) && MUTATING_VALUE.test(value)) return false;
      return true;
    } catch { return false; }
  }
}

export function escapeRegex(value: string): string { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

export function redactUrl(raw: string): string {
  try {
    const url = new URL(raw);
    url.username = ''; url.password = ''; url.hash = '';
    for (const key of [...url.searchParams.keys()]) url.searchParams.set(key, '[REDACTED]');
    return url.toString();
  } catch { return '[invalid URL]'; }
}

export function redactText(value: string, max = 1500): string {
  return String(value).replace(/(?:Bearer\s+)[\w.+\/-]+/gi, 'Bearer [REDACTED]')
    .replace(/((?:password|passwd|token|secret|api[_-]?key|session|authorization|cookie)[\w-]*\s*[=:]\s*)(?:"[^"]*"|'[^']*'|[^\s,;&]+)/gi, '$1[REDACTED]')
    .slice(0, max);
}
