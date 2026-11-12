import { Injectable, Logger } from '@nestjs/common';
import type { EntityManager } from 'typeorm';

/**
 * In-process domain event bus, deliberately tiny.
 *
 * This exists to break the Layer 1 -> Layer 2 dependency. Ingestion used to
 * import AssetsService just to call `matchAll()` after a run, which inverted the
 * dependency direction and made the corpus layer know that assets exist.
 *
 * Now ingestion publishes `corpus.changed` and never learns who listens.
 *
 * There are two kinds of listener, and the difference is not cosmetic:
 *
 * - **Live** (`on` + `emit`) runs in memory, synchronously, and a throwing handler is
 *   caught and logged rather than propagated. Re-matching assets after a successful
 *   ingest is this shape: worth retrying later, never worth rolling back committed
 *   CVEs for.
 *
 * - **Durable** (`onDurable` + `emitDurable`) runs *inside the caller's transaction*,
 *   against the same `EntityManager`. It is how the delivery outbox joins the write
 *   that it describes, so a crash between committing corpus rows and recording the
 *   intent to announce them cannot lose the announcement. A throwing durable handler
 *   propagates: that rollback is the point.
 *
 * Calling `emit()` never runs durable handlers. They would run outside any
 * transaction, which silently gives up exactly the atomicity they exist for, so the
 * two paths are kept apart rather than made convenient.
 */
export const CORPUS_CHANGED = 'corpus.changed';

export interface CorpusChangedEvent {
  /** CVEs written during the run. */
  processed: number;
  source: 'nvd' | 'cvefeed' | 'redhat' | 'manual';
}

type Handler<T = unknown> = (event: T) => void | Promise<void>;
type DurableHandler<T = unknown> = (event: T, manager: EntityManager) => void | Promise<void>;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

@Injectable()
export class DomainEvents {
  private readonly logger = new Logger(DomainEvents.name);
  private readonly handlers = new Map<string, Set<Handler>>();
  private readonly durableHandlers = new Map<string, Set<DurableHandler>>();

  /**
   * Subscribe a live listener. Returns an unsubscribe function.
   */
  on<T = CorpusChangedEvent>(event: string, handler: Handler<T>): () => void {
    const registered: Handler = (payload) => handler(payload as T);
    return this.add(this.handlers, event, registered);
  }

  /**
   * Subscribe a listener that must commit with the transaction publishing the event.
   *
   * The handler receives the publisher's `EntityManager`, so every write it makes
   * joins that transaction instead of opening its own connection.
   */
  onDurable<T = CorpusChangedEvent>(event: string, handler: DurableHandler<T>): () => void {
    const registered: DurableHandler = (payload, manager) => handler(payload as T, manager);
    return this.add(this.durableHandlers, event, registered);
  }

  /**
   * Publish to live listeners only.
   *
   * A listener that throws is logged and skipped: this bus exists to signal work
   * that has *already* been committed, and failing the caller here would roll back
   * good data to no benefit. Durable listeners are deliberately not called from
   * here — see `emitDurable`.
   */
  async emit(event: string, payload: unknown): Promise<void> {
    const handlers = this.handlers.get(event);
    if (!handlers || handlers.size === 0) {
      return;
    }
    for (const handler of handlers) {
      try {
        await handler(payload);
      } catch (error) {
        this.logger.error(`Handler for "${event}" failed: ${errorMessage(error)}`);
      }
    }
  }

  /**
   * Publish to durable listeners, inside `manager`'s transaction.
   *
   * Unlike `emit`, failures propagate. A listener that cannot record its work should
   * abort the transaction that produced the event: committing business state without
   * the announcement about it is the silent loss this whole mechanism exists to
   * prevent, so the ingest fails loudly instead.
   */
  async emitDurable(
    event: string,
    payload: unknown,
    manager: EntityManager,
  ): Promise<void> {
    const handlers = this.durableHandlers.get(event);
    if (!handlers || handlers.size === 0) {
      return;
    }
    for (const handler of handlers) {
      await handler(payload, manager);
    }
  }

  /** Number of listeners of either kind, for tests. */
  listenerCount(event: string): number {
    return (this.handlers.get(event)?.size ?? 0) + (this.durableHandlers.get(event)?.size ?? 0);
  }

  private add<T>(registry: Map<string, Set<T>>, event: string, handler: T): () => void {
    let set = registry.get(event);
    if (!set) {
      set = new Set();
      registry.set(event, set);
    }
    set.add(handler);
    return () => {
      set!.delete(handler);
    };
  }
}
