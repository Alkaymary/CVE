import { createHash } from 'node:crypto';

/** After redaction, each of request and response bodies is stored up to this size (ADR-0030). */
export const AUDIT_BODY_CAP = 1024 * 1024;

const REDACTED = '<redacted>';

const SECRET_NAMES = new Set([
  'password', 'pass', 'passwd', 'token', 'secret', 'authorization', 'cookie',
  'apikey', 'accesstoken', 'refreshtoken', 'jwt', 'totp', 'otp', 'recovery',
  'privatekey', 'clientsecret', 'credential', 'connectionstring',
]);

const SECRET_HEADERS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'proxy-authorization',
  'x-api-key',
]);

export function isSecretKey(key: string): boolean {
  const compact = String(key || '').replace(/[-_\s]/g, '').toLowerCase();
  if (SECRET_NAMES.has(compact)) return true;
  return /(password|secret|token)$/.test(compact) || compact.includes('apikey');
}

export function sha256Of(value: string | Buffer): string {
  return createHash('sha256').update(value).digest('hex');
}

export function sanitizeJson(value: unknown, cap = AUDIT_BODY_CAP): { value: unknown; truncated: boolean } {
  const walked = walk(value);
  const encoded = Buffer.byteLength(JSON.stringify(walked), 'utf8');
  if (encoded <= cap) return { value: walked, truncated: false };
  const preview = JSON.stringify(walked).slice(0, Math.min(cap, 4000));
  return { value: { _truncated: true, bytes: encoded, preview }, truncated: true };
}

export function sanitizeHeaders(headers: Record<string, unknown> | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!headers || typeof headers !== 'object') return out;
  for (const [rawKey, raw] of Object.entries(headers)) {
    const key = String(rawKey);
    const joined = Array.isArray(raw) ? raw.map((item) => String(item)).join(', ') : String(raw ?? '');
    out[key] = SECRET_HEADERS.has(key.toLowerCase()) ? REDACTED : joined.slice(0, 2000);
  }
  return out;
}

export function sanitizeQuery(search: string | undefined): { query: Record<string, string>; queryString: string } {
  const query: Record<string, string> = {};
  const raw = String(search || '').replace(/^\?/, '');
  if (!raw) return { query, queryString: '' };
  const params = new URLSearchParams(raw);
  const kept: string[] = [];
  for (const [key, value] of params.entries()) {
    const safe = isSecretKey(key) ? REDACTED : value.slice(0, 2000);
    query[key] = safe;
    kept.push(`${encodeURIComponent(key)}=${encodeURIComponent(safe)}`);
  }
  return { query, queryString: kept.join('&').slice(0, 2000) };
}

export interface UploadFileMeta {
  field: string;
  name: string;
  type: string;
  size: number;
  sha256: string | null;
}

export function sanitizeUploads(files: unknown): UploadFileMeta[] {
  const list = Array.isArray(files) ? files : files ? [files] : [];
  return list.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const file = item as {
      fieldname?: string;
      originalname?: string;
      mimetype?: string;
      size?: number;
      buffer?: Buffer;
    };
    const buffer = Buffer.isBuffer(file.buffer) ? file.buffer : null;
    return [{
      field: String(file.fieldname || 'file').slice(0, 64),
      name: String(file.originalname || '').slice(0, 200),
      type: String(file.mimetype || '').slice(0, 100),
      size: Number(file.size ?? buffer?.length ?? 0),
      sha256: buffer ? sha256Of(buffer) : null,
    }];
  });
}

export function payloadFromBody(body: unknown, contentType: string | undefined): {
  payload: unknown;
  text: string | null;
  bytes: number;
  sha256: string | null;
  truncated: boolean;
} {
  if (body === undefined || body === null) {
    return { payload: {}, text: null, bytes: 0, sha256: null, truncated: false };
  }
  if (typeof body === 'string' || Buffer.isBuffer(body)) {
    const raw = typeof body === 'string' ? body : body.toString('utf8');
    const bytes = Buffer.byteLength(raw, 'utf8');
    const hash = sha256Of(raw);
    const type = String(contentType || '');
    if (type.includes('json')) {
      try {
        const parsed = JSON.parse(raw) as unknown;
        const { value, truncated } = sanitizeJson(parsed);
        return { payload: value, text: null, bytes, sha256: hash, truncated };
      } catch {
        /* fall through as text */
      }
    }
    const truncated = bytes > AUDIT_BODY_CAP;
    const text = truncated ? raw.slice(0, AUDIT_BODY_CAP) : raw;
    return { payload: {}, text, bytes, sha256: hash, truncated };
  }
  const encoded = Buffer.from(JSON.stringify(body));
  const { value, truncated } = sanitizeJson(body);
  return {
    payload: value,
    text: null,
    bytes: encoded.length,
    sha256: sha256Of(encoded),
    truncated,
  };
}

function walk(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => walk(item));
  if (value && typeof value === 'object') {
    if (Buffer.isBuffer(value)) return { _encoding: 'omitted', bytes: value.length, sha256: sha256Of(value) };
    const record = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(record)) {
      out[key] = isSecretKey(key) ? REDACTED : walk(nested);
    }
    return out;
  }
  return value ?? null;
}
