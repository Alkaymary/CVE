import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { NextFunction, Response } from 'express';
import { runAuditContext } from './audit.context';
import type { AuditableRequest } from './audit.target';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Opens one audit correlation scope per request and attaches its id to the
 * request and to the response. Guards and pipes run after middleware, so a
 * rejected call still carries the same id into the exception filter.
 *
 * An upstream `X-Request-Id` is honoured only when it is a UUID; anything else
 * is replaced, so a client cannot forge a correlation id that collides with a
 * real one.
 */
@Injectable()
export class AuditContextMiddleware implements NestMiddleware {
  use(req: AuditableRequest & { headers?: Record<string, unknown> }, res: Response, next: NextFunction): void {
    const header = req.headers?.['x-request-id'];
    const candidate = Array.isArray(header) ? header[0] : header;
    const requestId = typeof candidate === 'string' && UUID_PATTERN.test(candidate) ? candidate : randomUUID();
    req.auditRequestId = requestId;
    // Echo the id back so the caller can correlate its log line with the server's.
    res.setHeader('X-Request-Id', requestId);
    runAuditContext({ requestId, domainAudited: false, pending: {} }, next);
  }
}
