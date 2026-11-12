import { ArgumentsHost, Catch, Logger } from '@nestjs/common';
import { BaseExceptionFilter, HttpAdapterHost } from '@nestjs/core';
import { randomUUID } from 'node:crypto';
import { currentAuditContext } from './audit.context';
import { actionFromRequest, actorOf, categoryOf, statusOf, targetOf, RouteContext } from './audit.target';
import { buildHttpEnvelope, type EnvelopeRequest } from './audit-envelope';
import { isAuditNoisePath } from './audit-skip';
import { AuditEventService } from './audit-event.service';
import { AuditTraceService } from './audit-trace.service';
import { AuditService, severityOfAction } from './audit.service';

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

@Catch()
export class AuditExceptionFilter extends BaseExceptionFilter {
  private readonly logger = new Logger(AuditExceptionFilter.name);

  constructor(
    adapterHost: HttpAdapterHost,
    private readonly events: AuditEventService,
    private readonly audit: AuditService,
    private readonly trace: AuditTraceService,
  ) {
    super(adapterHost.httpAdapter);
  }

  async catch(exception: unknown, host: ArgumentsHost): Promise<void> {
    try {
      const req = host.switchToHttp().getRequest<EnvelopeRequest>();
      const method = String(req.method || 'GET').toUpperCase();
      const path = String(req.originalUrl || req.url || '').split('?')[0];
      if (isAuditNoisePath(req.originalUrl || req.url || path)) {
        super.catch(exception, host);
        return;
      }
      const action = actionFromRequest(host as unknown as RouteContext, req, method);
      const category = categoryOf(action, method);
      const [targetType, targetId] = targetOf(path);
      const status = statusOf(exception);
      const outcome = status === 403 ? 'denied' : 'failure';
      const actor = actorOf(req, null);
      const actorType = actor.id ? 'user' : 'anonymous';
      const requestId = currentAuditContext()?.requestId ?? req.auditRequestId ?? randomUUID();
      const errorName = exception instanceof Error ? exception.constructor.name : 'UnknownError';
      const detail = exception instanceof Error ? exception.message : String(exception);
      // One stdout line per failure, correlated with the client via the echoed id,
      // so an operator can trace an error without opening the audit UI first.
      const line = `${method} ${path} -> ${status} (${errorName}) req=${requestId}: ${detail}`;
      if (status >= 500) this.logger.error(line);
      else this.logger.warn(line);
      const envelope = buildHttpEnvelope(req, host as unknown as RouteContext);
      const isRead = READ_METHODS.has(method);

      await this.events.record({
        workspaceId: actor.workspaceId,
        integrity: isRead ? 'observed' : 'chained',
        eventName: action,
        eventCategory: category,
        severity: severityOfAction(action, outcome),
        source: 'api',
        actorUserId: actor.id,
        actorUsername: actor.username,
        actorType,
        envelope,
        httpStatus: status,
        outcome,
        errorClass: errorName,
        targetType,
        targetId,
        requestId,
      });

      const metadata = { path, method, status, error: errorName };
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
          status,
          outcome,
          metadata,
        });
      } else {
        await this.audit.record({
          workspaceId: actor.workspaceId,
          actorUserId: actor.id,
          actorUsername: actor.username,
          actorType,
          action,
          category,
          targetType,
          targetId,
          outcome,
          requestId,
          ipAddress: req.ip ?? null,
          metadata,
        });
      }
    } catch {
      /* never fail the HTTP error path because auditing failed */
    }
    super.catch(exception, host);
  }
}
