import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { ROLE_PRESETS, PERMISSION_CATALOG } from '../auth/permissions';

/**
 * ADR-0031 boundary locks: catalog truth and department-app consume-plane.
 * These are static guards so a future UI cannot quietly re-open platform channel CRUD.
 */
describe('extension control boundaries (ADR-0031)', () => {
  it('grants integrations:manage to managers only among non-admin presets', () => {
    assert.equal(ROLE_PRESETS.manager.includes('integrations:manage'), true);
    for (const role of ['viewer', 'analyst', 'auditor'] as const) {
      assert.equal(
        ROLE_PRESETS[role].includes('integrations:manage'),
        false,
        `${role} must not receive integrations:manage`,
      );
    }
  });

  it('documents integrations:manage as department channel administration', () => {
    const manage = PERMISSION_CATALOG.find((entry) => entry.key === 'integrations:manage');
    assert.ok(manage?.description.includes('department'));
    assert.ok(manage?.description.includes('/api/delivery stays admin-only'));
  });

  it('department app channel loading uses /workspaces/:id/channels not platform delivery lists', () => {
    const source = readFileSync(join(process.cwd(), 'public', 'app.js'), 'utf8');
    const start = source.indexOf('function integrationMeta()');
    assert.ok(start >= 0);
    const end = source.indexOf('\nasync function renderIntegrationChannel', start);
    const body = source.slice(start, end > start ? end : start + 2000);
    assert.match(body, /\/api\/workspaces\/\$\{workspaceId\}\/channels|\/api\/workspaces\/\$\{.*\}\/channels/);
    assert.equal(body.includes('/api/delivery/email-subscriptions'), false);
    assert.equal(body.includes('/api/delivery/subscriptions'), false);
  });

  it('extensions controller stays console-admin gated', () => {
    const source = readFileSync(
      join(process.cwd(), 'src', 'modules', 'extensions', 'extensions.controller.ts'),
      'utf8',
    );
    assert.match(source, /@ConsoleAccess\(\)/);
    assert.match(source, /@Roles\('admin'\)/);
    assert.match(source, /workspaces\/:workspaceId\/extensions/);
    assert.match(source, /Patch\('policy'\)/);
  });
});
