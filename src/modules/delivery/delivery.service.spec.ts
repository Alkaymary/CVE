import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { EntityManager } from 'typeorm';
import { DomainEvents } from '../../core/events/domain-events';
import { RESOURCE_CRUD_EVENTS } from '../../core/events/resource-events';
import { OPERATIONAL_EVENTS } from '../../core/events/operational-events';
import { DeliveryService } from './delivery.service';
import { WEBHOOK_EVENTS } from './webhook-events';

describe('DeliveryService durable event bridge', () => {
  it('registers every subscribable event and enqueues resource mutations with the publisher manager', async () => {
    const events = new DomainEvents();
    const manager = { transaction: true } as unknown as EntityManager;
    const calls: Array<{ event: string; payload: unknown; manager: unknown }> = [];
    const outbox = {
      enqueue: async (event: string, payload: unknown, eventManager: unknown) => {
        calls.push({ event, payload, manager: eventManager });
        return 'delivery-id';
      },
    };
    const service = new DeliveryService({} as never, outbox as never, events);

    service.onModuleInit();

    for (const definition of WEBHOOK_EVENTS.filter((event) => event.subscribable)) {
      assert.equal(events.listenerCount(definition.name), 1, definition.name);
    }
    for (const event of [...RESOURCE_CRUD_EVENTS, ...OPERATIONAL_EVENTS]) {
      const payload = { event };
      await events.emitDurable(event, payload, manager);
    }
    assert.deepEqual(calls, [...RESOURCE_CRUD_EVENTS, ...OPERATIONAL_EVENTS].map((event) => ({
      event,
      payload: { event },
      manager,
    })));
  });
});
