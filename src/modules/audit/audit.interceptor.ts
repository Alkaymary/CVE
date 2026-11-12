import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Observable, mergeMap } from 'rxjs';
import { currentAuditContext } from './audit.context';
import { actionOf, actorOf, categoryOf, targetOf, AuditableRequest } from './audit.target';
import { buildHttpEnvelope, responseProjection, type EnvelopeRequest } from './audit-envelope';
import { isAuditNoisePath } from './audit-skip';
import { AuditEventService } from './audit-event.service';
import { AuditTraceService } from './audit-trace.service';
import { AuditService, severityOfAction } from './audit.service';

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * One `audit_event` row per completed call (ADR-0030), with the full HTTP
 * envelope. Dual-writes the legacy chain/trace so cut-over can be verified.
 * Poll/status noise paths are skipped (see `audit-skip.ts`).
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly events: AuditEventService,
    private readonly audit: AuditService,
    private readonly trace: AuditTraceService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<EnvelopeRequest>();
    const method = String(req.method || 'GET').toUpperCase();
    const path = String(req.originalUrl || req.url || '').split('?')[0];
    if (isAuditNoisePath(req.originalUrl || req.url || path)) {
      return next.handle();
    }
    const action = actionOf(context, method);
    const category = categoryOf(action, method);
    const [targetType, targetId] = targetOf(path);
    const started = Date.now();
    const requestId = currentAuditContext()?.requestId ?? req.auditRequestId ?? randomUUID();
    const isRead = READ_METHODS.has(method);

    return next.handle().pipe(
      mergeMap(async (value) => {
        const actor = actorOf(req, value);
        const durationMs = Date.now() - started;
        const actorType = actor.id ? 'user' : actor.username ? 'anonymous' : 'system';
        const envelope = buildHttpEnvelope(req, context);
        const response = responseProjection(value);
        const user = req.user as AuditableRequest['user'] & {
          displayName?: string;
          realm?: string;
          role?: string;
        } | undefined;
        await this.events.record({
          workspaceId: actor.workspaceId,
          integrity: isRead ? 'observed' : 'chained',
          eventName: action,
          eventCategory: category,
          severity: severityOfAction(action, 'success'),
          source: 'api',
          actorUserId: actor.id,
          actorUsername: actor.username,
          actorDisplayName: user?.displayName ?? null,
          actorType,
          actorRealm: user?.realm ?? null,
          actorRole: user?.role ?? null,
          envelope,
          httpStatus: 200,
          durationMs,
          responsePayload: response.payload,
          responsePayloadText: response.text,
          responseBytes: response.bytes,
          responseTruncated: response.truncated,
          targetType,
          targetId,
          outcome: 'success',
          requestId,
        });
        if (isRead || currentAuditContext()?.domainAudited) {
          await this.trace.record({
            workspaceId: actor.workspaceId,
            requestId,
            actorUserId: actor.id,
            actorUsername: actor.username,
            actorType,
            eventKey: action,
            category,
            method,
            path,
            status: 200,
            durationMs,
            outcome: 'success',
            metadata: { path, method },
          });
          return value;
        }
        await this.audit.record({
          workspaceId: actor.workspaceId,
          actorUserId: actor.id,
          actorUsername: actor.username,
          actorType,
          action,
          category,
          targetType,
          targetId,
          outcome: 'success',
          requestId,
          ipAddress: req.ip ?? null,
          userAgent: envelope.userAgent,
          metadata: { path, method, status: 200, durationMs },
        });
        return value;
      }),
    );
  }
}
