import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { markDomainAudited, runAuditContext } from './audit.context';
import { AuditInterceptor } from './audit.interceptor';
import type { AuditEventWrite } from './audit-event.service';
import type { AuditEntryInput } from './audit.service';
import type { AuditTraceInput } from './audit-trace.service';

interface Captured {
  events: AuditEventWrite[];
  entries: AuditEntryInput[];
  traces: AuditTraceInput[];
}

function interceptor(): { interceptor: AuditInterceptor; captured: Captured } {
  const captured: Captured = { events: [], entries: [], traces: [] };
  const events = {
    record: async (input: AuditEventWrite) => { captured.events.push(input); },
  };
  const audit = {
    record: async (input: AuditEntryInput) => {
      captured.entries.push(input);
      markDomainAudited();
    },
  };
  const trace = {
    record: async (input: AuditTraceInput) => { captured.traces.push(input); },
  };
  return {
    interceptor: new AuditInterceptor(
      events as never,
      audit as never,
      trace as never,
    ),
    captured,
  };
}

function context(
  req: Record<string, unknown>,
  controller = 'AssetsController',
  handler = 'list',
): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => req }),
    getClass: () => ({ name: controller }),
    getHandler: () => ({ name: handler }),
  } as unknown as ExecutionContext;
}

function handler(value: unknown): CallHandler {
  return { handle: () => of(value) };
}

test('cvefeed runs and sync status polls write no audit rows', async () => {
  const { interceptor: audit, captured } = interceptor();
  for (const originalUrl of [
    '/api/cvefeed/runs?limit=12',
    '/api/sync/status',
    '/api/sync/runs',
    '/api/redhat/runs?limit=12',
    '/api/projects/alerts',
    '/api/cves?page=1&pageSize=20&search=sdw&sort=risk',
  ]) {
    captured.events.length = 0;
    captured.entries.length = 0;
    captured.traces.length = 0;
    const req = {
      method: 'GET',
      originalUrl,
      user: { id: 7, username: 'analyst', workspaceId: 2 },
    };
    await lastValueFrom(audit.intercept(context(req, 'SyncController', 'status'), handler({ ok: true })));
    assert.equal(captured.events.length, 0, originalUrl);
    assert.equal(captured.entries.length, 0, originalUrl);
    assert.equal(captured.traces.length, 0, originalUrl);
  }
});

test('a read writes an observed event and a legacy trace', async () => {
  const { interceptor: audit, captured } = interceptor();
  const req = {
    method: 'GET',
    originalUrl: '/api/assets?q=payments',
    ip: '10.0.0.4',
    headers: { 'user-agent': 'test-agent', referer: 'http://127.0.0.1:4300/#/audit' },
    user: { id: 7, username: 'analyst', workspaceId: 2, realm: 'app' },
  };

  await runAuditContext({ requestId: '11111111-1111-4111-8111-111111111111', domainAudited: false, pending: {} }, () =>
    lastValueFrom(audit.intercept(context(req, 'AssetsController', 'list'), handler([]))),
  );

  assert.equal(captured.entries.length, 0, 'reads do not grow the chain');
  assert.equal(captured.traces.length, 1);
  assert.equal(captured.events.length, 1);
  assert.equal(captured.events[0].integrity, 'observed');
  assert.equal(captured.events[0].eventName, 'assets.list');
  assert.equal(captured.events[0].envelope?.query.q, 'payments');
  assert.equal(captured.events[0].envelope?.referer, 'http://127.0.0.1:4300/#/audit');
  assert.equal(captured.events[0].envelope?.ipAddress, '10.0.0.4');
  assert.equal(captured.traces[0].path, '/api/assets');
});

test('a mutation without a domain entry becomes one chained event and a legacy row', async () => {
  const { interceptor: audit, captured } = interceptor();
  const req = {
    method: 'POST',
    originalUrl: '/api/assets',
    body: { name: 'web', password: 'nope' },
    user: { id: 7, username: 'analyst', workspaceId: 2 },
  };

  await lastValueFrom(audit.intercept(context(req, 'AssetsController', 'create'), handler({ id: 1 })));

  assert.equal(captured.traces.length, 0);
  assert.equal(captured.entries.length, 1);
  assert.equal(captured.events.length, 1);
  assert.equal(captured.events[0].integrity, 'chained');
  assert.equal(captured.events[0].eventName, 'assets.create');
  assert.equal((captured.events[0].envelope?.requestPayload as Record<string, unknown>).name, 'web');
  assert.equal((captured.events[0].envelope?.requestPayload as Record<string, unknown>).password, '<redacted>');
  assert.equal(JSON.stringify(captured.events[0]).includes('nope'), false);
});

test('a mutation already audited by its service still records the HTTP envelope once', async () => {
  const { interceptor: audit, captured } = interceptor();
  const req = { method: 'POST', originalUrl: '/api/projects/10/reports', user: { id: 7, username: 'analyst', workspaceId: 2 } };
  const domainAudited: CallHandler = {
    handle: () => {
      markDomainAudited({ action: 'project-reports.create' });
      return of({ id: 3 });
    },
  };

  await runAuditContext({ requestId: '22222222-2222-4222-8222-222222222222', domainAudited: false, pending: {} }, () =>
    lastValueFrom(audit.intercept(context(req, 'ProjectReportsController', 'create'), domainAudited)),
  );

  assert.equal(captured.entries.length, 0, 'the service entry is the canonical legacy row');
  assert.equal(captured.traces.length, 1);
  assert.equal(captured.events.length, 1);
  assert.equal(captured.events[0].eventName, 'project-reports.create');
});
