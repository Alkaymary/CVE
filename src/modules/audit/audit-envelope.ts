import type { AuditableRequest, RouteContext } from './audit.target';
import {
  payloadFromBody,
  sanitizeHeaders,
  sanitizeJson,
  sanitizeQuery,
  sanitizeUploads,
  sha256Of,
  type UploadFileMeta,
} from './audit-sanitize';

export interface EnvelopeRequest extends AuditableRequest {
  protocol?: string;
  hostname?: string;
  query?: unknown;
  params?: Record<string, string | string[] | undefined>;
  files?: unknown;
  route?: { path?: string };
}

export interface HttpEnvelope {
  httpMethod: string;
  endpoint: string | null;
  requestPath: string;
  routeParams: Record<string, unknown>;
  query: Record<string, unknown>;
  queryString: string;
  referer: string | null;
  origin: string | null;
  host: string | null;
  protocol: string | null;
  ipAddress: string | null;
  forwardedFor: string | null;
  realIp: string | null;
  userAgent: string | null;
  accept: string | null;
  acceptLanguage: string | null;
  contentType: string | null;
  contentLength: number | null;
  requestHeaders: Record<string, string>;
  requestPayload: unknown;
  requestPayloadText: string | null;
  payloadBytes: number;
  payloadSha256: string | null;
  payloadTruncated: boolean;
  uploadFiles: UploadFileMeta[];
  uiRoute: string | null;
  controller: string | null;
  handler: string | null;
}

export function headerValue(headers: Record<string, unknown> | undefined, name: string): string | null {
  if (!headers) return null;
  const match = Object.entries(headers).find(([key]) => key.toLowerCase() === name.toLowerCase());
  if (!match) return null;
  const value = match[1];
  const text = Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '');
  return text ? text.slice(0, name === 'user-agent' ? 500 : 500) : null;
}

export function buildHttpEnvelope(req: EnvelopeRequest, context?: RouteContext): HttpEnvelope {
  const method = String(req.method || 'GET').toUpperCase();
  const original = String(req.originalUrl || req.url || '');
  const [pathPart, queryPart] = original.split('?');
  const requestPath = pathPart.slice(0, 500);
  const headers = (req.headers ?? {}) as Record<string, unknown>;
  const contentType = headerValue(headers, 'content-type');
  const contentLengthRaw = headerValue(headers, 'content-length');
  const contentLength = contentLengthRaw && Number.isFinite(Number(contentLengthRaw)) ? Number(contentLengthRaw) : null;
  const queryFromUrl = sanitizeQuery(queryPart);
  const body = payloadFromBody(req.body, contentType ?? undefined);
  const endpoint = req.route?.path
    ? String(req.route.path).slice(0, 200)
    : null;
  const routeParams: Record<string, unknown> = {};
  if (req.params) {
    for (const [key, value] of Object.entries(req.params)) {
      routeParams[key] = Array.isArray(value) ? value.join(',') : value ?? null;
    }
  }
  return {
    httpMethod: method.slice(0, 8),
    endpoint,
    requestPath,
    routeParams,
    query: queryFromUrl.query,
    queryString: queryFromUrl.queryString,
    referer: headerValue(headers, 'referer'),
    origin: headerValue(headers, 'origin'),
    host: headerValue(headers, 'host') ?? (req.hostname ? String(req.hostname).slice(0, 255) : null),
    protocol: req.protocol ? String(req.protocol).slice(0, 16) : null,
    ipAddress: req.ip ? String(req.ip).slice(0, 45) : null,
    forwardedFor: headerValue(headers, 'x-forwarded-for'),
    realIp: headerValue(headers, 'x-real-ip')?.slice(0, 45) ?? null,
    userAgent: headerValue(headers, 'user-agent'),
    accept: headerValue(headers, 'accept')?.slice(0, 200) ?? null,
    acceptLanguage: headerValue(headers, 'accept-language')?.slice(0, 100) ?? null,
    contentType: contentType ? contentType.slice(0, 100) : null,
    contentLength,
    requestHeaders: sanitizeHeaders(headers),
    requestPayload: body.payload,
    requestPayloadText: body.text,
    payloadBytes: body.bytes || contentLength || 0,
    payloadSha256: body.sha256,
    payloadTruncated: body.truncated,
    uploadFiles: sanitizeUploads(req.files),
    uiRoute: headerValue(headers, 'x-cvem-route')?.slice(0, 300) ?? null,
    controller: context?.getClass()?.name?.slice(0, 120) ?? null,
    handler: context?.getHandler()?.name?.slice(0, 120) ?? null,
  };
}

export function responseProjection(value: unknown, contentType?: string | null): {
  payload: unknown;
  text: string | null;
  bytes: number;
  truncated: boolean;
  sha256: string | null;
} {
  if (value === undefined || value === null) {
    return { payload: {}, text: null, bytes: 0, truncated: false, sha256: null };
  }
  if (typeof value === 'string' || Buffer.isBuffer(value)) {
    const raw = typeof value === 'string' ? value : value.toString('utf8');
    return {
      payload: {},
      text: raw.slice(0, 1024 * 1024),
      bytes: Buffer.byteLength(raw, 'utf8'),
      truncated: Buffer.byteLength(raw, 'utf8') > 1024 * 1024,
      sha256: sha256Of(raw),
    };
  }
  const encoded = Buffer.from(JSON.stringify(value));
  const { value: payload, truncated } = sanitizeJson(value);
  return {
    payload,
    text: contentType && !String(contentType).includes('json') ? null : null,
    bytes: encoded.length,
    truncated,
    sha256: sha256Of(encoded),
  };
}
