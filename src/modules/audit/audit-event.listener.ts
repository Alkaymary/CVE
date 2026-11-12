import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { CORPUS_CHANGED, DomainEvents } from '../../core/events/domain-events';
import {
  AUTH_LOGIN,
  SYNC_FAILED,
  SYNC_STARTED,
  SYNC_SUCCEEDED,
  USER_CREATED,
} from '../../core/events/operational-events';
import { AuditEntryInput, AuditService } from './audit.service';

interface OperationalPayload {
  userId?: number;
  username?: string;
  runId?: number;
  source?: string;
  kind?: string;
  status?: string;
  processed?: number;
  added?: number;
  updated?: number;
  role?: string;
  isActive?: boolean;
  realm?: string;
}

/**
 * Mirrors the domain's operational events into the audit trail, so a sync run,
 * a corpus change or an identity event is visible even when no HTTP request
 * produced it.
 *
 * The events are emitted durably (inside the producer's transaction), which is
 * why the subscription is durable: a live listener would never see them. The
 * write itself is a normal, non-throwing audit append, so a trail problem can
 * never roll back committed ingest work.
 *
 * Deliberately not mirrored: the per-row `vulnerability.*`, `asset.*` and
 * `finding.*` resource events. Re-matching emits one per finding, so recording
 * them would serialize thousands of chained writes behind one advisory lock on
 * every scan. Their cause is recorded (`event.corpus.changed`, `event.sync.*`)
 * and every user-initiated mutation is recorded at the HTTP boundary.
 */
@Injectable()
export class AuditEventListener implements OnModuleInit, OnModuleDestroy {
  private readonly unsubscribers: Array<() => void> = [];

  constructor(
    private readonly events: DomainEvents,
    private readonly audit: AuditService,
  ) {}

  onModuleInit(): void {
    for (const event of [SYNC_STARTED, SYNC_SUCCEEDED, SYNC_FAILED, AUTH_LOGIN, USER_CREATED]) {
      this.unsubscribers.push(
        this.events.onDurable(event, (payload: OperationalPayload, _manager: EntityManager) =>
          this.record(event, payload),
        ),
      );
    }
    // corpus.changed is published live after the ingest transaction commits.
    this.unsubscribers.push(
      this.events.on(CORPUS_CHANGED, (payload: OperationalPayload) => this.record(CORPUS_CHANGED, payload)),
    );
  }

  onModuleDestroy(): void {
    for (const off of this.unsubscribers.splice(0)) off();
  }

  private async record(event: string, payload: unknown): Promise<void> {
    const data: OperationalPayload = payload && typeof payload === 'object'
      ? (payload as OperationalPayload)
      : {};
    const isIdentity = event === AUTH_LOGIN || event === USER_CREATED;
    const input: AuditEntryInput = {
      workspaceId: null,
      actorUserId: typeof data.userId === 'number' ? data.userId : null,
      actorUsername: typeof data.username === 'string' ? data.username : '',
      actorType: data.realm === 'console' ? 'console' : (typeof data.userId === 'number' ? 'user' : 'system'),
      action: `event.${event}`,
      targetType: isIdentity ? 'user' : event === CORPUS_CHANGED ? null : 'sync',
      targetId: isIdentity
        ? (typeof data.userId === 'number' ? data.userId : null)
        : (typeof data.runId === 'number' ? data.runId : null),
      outcome: event === SYNC_FAILED ? 'failure' : 'success',
      metadata: { ...data },
    };
    // Never throws: an audit outage must not abort the committed work the event
    // describes.
    await this.audit.record(input);
  }
}
