import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPrometheus } from './metrics.service';

test('renderPrometheus exposes the core gauges', () => {
  const text = renderPrometheus({
    up: true,
    uptimeSeconds: 42,
    dbUp: true,
    outboxPending: 3,
    outboxDead: 1,
  });

  assert.match(text, /^cvem_up 1$/m);
  assert.match(text, /^cvem_uptime_seconds 42$/m);
  assert.match(text, /^cvem_db_up 1$/m);
  assert.match(text, /^cvem_delivery_outbox_total\{state="pending"\} 3$/m);
  assert.match(text, /^cvem_delivery_outbox_total\{state="dead"\} 1$/m);
});

test('renderPrometheus omits the outbox block when the table is absent', () => {
  const text = renderPrometheus({
    up: true,
    uptimeSeconds: 1,
    dbUp: false,
    outboxPending: null,
    outboxDead: null,
  });

  assert.match(text, /^cvem_db_up 0$/m);
  assert.equal(text.includes('cvem_delivery_outbox_total'), false);
});

test('renderPrometheus emits only valid exposition lines', () => {
  const text = renderPrometheus({
    up: true,
    uptimeSeconds: 5,
    dbUp: true,
    outboxPending: 0,
    outboxDead: 0,
  });

  const linePattern = /^(#.*|[a-zA-Z_:][a-zA-Z0-9_:]*(\{.*\})? [0-9.+-eE]+)$/;
  for (const line of text.trimEnd().split('\n')) {
    assert.ok(linePattern.test(line), `invalid exposition line: ${line}`);
  }
});
