import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  TELEGRAM_TEMPLATE_MAX,
  WorkspaceTelegramSettingsService,
} from './workspace-telegram-settings.service';

function serviceWith(stored: { workspaceId: number; textTemplate: string | null } | null = null) {
  const rows: Record<string, unknown>[] = [];
  const repo = {
    findOne: async () => (stored ? { ...stored, updatedAt: new Date('2026-01-02T03:04:05Z'), updatedBy: 'ops' } : null),
    create: (value: unknown) => value,
    save: async (value: unknown) => { rows.push(value as Record<string, unknown>); return value; },
  };
  return { service: new WorkspaceTelegramSettingsService(repo as never), rows };
}

test('a department without a stored template keeps the built-in message', async () => {
  const { service } = serviceWith(null);
  assert.equal(await service.template(1), null);
  assert.equal(await service.template(null), null);
});

test('an empty template clears the row instead of storing whitespace', async () => {
  const { service, rows } = serviceWith(null);
  const saved = await service.save(1, { textTemplate: '   \n ' }, 'ops');
  assert.equal(saved.textTemplate, null);
  assert.equal(rows.length, 1);
});

test('a template over the budget is rejected', async () => {
  const { service } = serviceWith(null);
  await assert.rejects(
    service.save(1, { textTemplate: 'x'.repeat(TELEGRAM_TEMPLATE_MAX + 1) }, 'ops'),
    /at most/,
  );
});

test('control characters are rejected', async () => {
  const { service } = serviceWith(null);
  await assert.rejects(
    service.save(1, { textTemplate: 'hello\u0000world' }, 'ops'),
    /control characters/,
  );
});

test('the view never invents a template that was not stored', async () => {
  const { service } = serviceWith({ workspaceId: 4, textTemplate: '*{{title}}*' });
  const view = await service.view(4);
  assert.equal(view.textTemplate, '*{{title}}*');
  assert.equal(view.updatedAt, '2026-01-02T03:04:05.000Z');
});

test('referenced variables are reported for the editor hint', async () => {
  const { service } = serviceWith(null);
  assert.deepEqual(
    service.variablesIn('{{title}} {{ cveId }} {{title}} {{unknown}}'),
    ['title', 'cveId', 'unknown'],
  );
});
