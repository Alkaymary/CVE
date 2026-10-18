import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CORPUS_CHANGED, DomainEvents } from './domain-events';
import type { EntityManager } from 'typeorm';

/**
 * The two listener kinds exist to make a specific safety property measurable: writes
 * that describe committed work must commit *with* that work (durable, inside the
 * publisher's transaction), while signals of already-committed work must never be able
 * to roll it back (live, errors swallowed). These tests pin the split so neither path
 * can silently grow into the other.
 */
describe('DomainEvents', () => {
  it('runs live handlers when the event is emitted', async () => {
    const bus = new DomainEvents();
    const seen: unknown[] = [];
    bus.on(CORPUS_CHANGED, async (payload) => {
      seen.push(payload);
    });

    await bus.emit(CORPUS_CHANGED, { processed: 3 });

    assert.equal(seen.length, 1);
    assert.deepEqual(seen[0], { processed: 3 });
  });

  it('swallows live-handler failures so a listener cannot roll back committed work', async () => {
    const bus = new DomainEvents();
    bus.on(CORPUS_CHANGED, async () => {
      throw new Error('listener exploded');
    });
    bus.on(CORPUS_CHANGED, async (payload) => {
      assert.deepEqual(payload, { processed: 1 });
    });

    // Must not throw: the corpus is already committed at emit time, and failing the
    // caller here would roll back good data to punish a listener.
    await bus.emit(CORPUS_CHANGED, { processed: 1 });
  });

  it('never runs durable handlers from a plain emit', async () => {
    const bus = new DomainEvents();
    let ran = false;
    bus.onDurable(CORPUS_CHANGED, async () => {
      ran = true;
    });

    await bus.emit(CORPUS_CHANGED, { processed: 1 });

    // Outside a transaction a durable handler would silently give up the atomicity it
    // exists for, so it must not be reachable from this path at all.
    assert.equal(ran, false);
  });

  it('runs durable handlers with the caller\u2019s transaction', async () => {
    const bus = new DomainEvents();
    const manager = {} as unknown as EntityManager;
    let seen: { payload: unknown; withManager: unknown } | null = null;
    bus.onDurable(CORPUS_CHANGED, async (payload, passed) => {
      seen = { payload, withManager: passed };
    });

    await bus.emitDurable(CORPUS_CHANGED, { processed: 7 }, manager);

    assert.deepEqual(seen?.payload, { processed: 7 });
    assert.equal(seen?.withManager, manager);
  });

  it('propagates durable-handler failures to abort the transaction', async () => {
    const bus = new DomainEvents();
    bus.onDurable(CORPUS_CHANGED, async () => {
      throw new Error('cannot record the announcement');
    });

    // A durable listener that cannot land its write must fail the ingest loudly —
    // committing the corpus without the announcement is the silent loss it exists to
    // prevent.
    await assert.rejects(
      () => bus.emitDurable(CORPUS_CHANGED, { processed: 1 }, {} as EntityManager),
      /cannot record the announcement/,
    );
  });

  it('returns unsubscribe functions that stop delivery', async () => {
    const bus = new DomainEvents();
    const seen: unknown[] = [];
    const off = bus.on(CORPUS_CHANGED, async (payload) => {
      seen.push(payload);
    });

    off();
    await bus.emit(CORPUS_CHANGED, { processed: 1 });

    assert.equal(seen.length, 0);
    assert.equal(bus.listenerCount(CORPUS_CHANGED), 0);
  });
});