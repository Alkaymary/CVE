import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ArgumentsHost, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import type { HttpAdapterHost } from '@nestjs/core';
import { AuditExceptionFilter } from './audit.exception-filter';
import type { AuditEventWrite } from './audit-event.service';
import type { AuditEntryInput } from './audit.service';
import type { AuditTraceInput } from './audit-trace.service';

interface Captured {
  events: AuditEventWrite[];
  entries: AuditEntryInput[];
  traces: AuditTraceInput[];
}

function filter(): { filter: AuditExceptionFilter; captured: Captured } {
  const captured: Captured = { events: [], entries: [], traces: [] };
  const events = { record: async (input: AuditEventWrite) => { captured.events.push(input); } };
  const audit = { record: async (input: AuditEntryInput) => { captured.entries.push(input); } };
  const trace = { record: async (input: AuditTraceInput) => { captured.traces.push(input); } };
  const adapterHost = {
    httpAdapter: { isHeadersSent: () => false, reply: () => undefined },
  } as unknown as HttpAdapterHost;
  return {
    filter: new AuditExceptionFilter(adapterHost, events as never, audit as never, trace as never),
    captured,
  };
}

function host(req: Record<string, unknown>, controller = 'AssetsController', handler = 'remove'): ArgumentsHost {
  return {
    switchToHttp: () => ({ getRequest: () => req }),
    getArgByIndex: () => ({}),
    getClass: () => (controller ? { name: controller } : undefined),
    getHandler: () => (handler ? { name: handler } : undefined),
  } as unknown as ArgumentsHost;
}

test('a rejected mutation is recorded as denied even though the guard unwinds past the interceptor', async () => {
  const { filter: exceptions, captured } = filter();
  const req = { method: 'DELETE', originalUrl: '/api/assets/42', ip: '10.0.0.9' };

  await exceptions.catch(new UnauthorizedException('Invalid token'), host(req));

  assert.equal(captured.traces.length, 0);
  assert.equal(captured.entries.length, 1);
  assert.equal(captured.events.length, 1);
  const entry = captured.entries[0];
  assert.equal(entry.action, 'assets.remove');
  assert.equal(entry.outcome, 'failure');
  assert.equal(captured.events[0].errorClass, 'UnauthorizedException');
  assert.equal(captured.events[0].httpStatus, 401);
  assert.equal(captured.events[0].envelope?.ipAddress, '10.0.0.9');
});

test('a role rejection is recorded as denied with the signed-in actor', async () => {
  const { filter: exceptions, captured } = filter();
  const req = { method: 'PATCH', originalUrl: '/api/assets/42', user: { id: 4, username: 'viewer', workspaceId: 1 } };

  await exceptions.catch(new ForbiddenException('Insufficient role'), host(req, 'AssetsController', 'update'));

  assert.equal(captured.entries[0].outcome, 'denied');
  assert.equal(captured.entries[0].actorUsername, 'viewer');
  assert.equal(captured.events[0].outcome, 'denied');
});

test('a failed login is attributed to the attempted username and never stores the password', async () => {
  const { filter: exceptions, captured } = filter();
  const req = {
    method: 'POST',
    originalUrl: '/api/auth/login',
    body: { username: '  admin  ', password: 'super-secret' },
  };

  await exceptions.catch(new UnauthorizedException('Invalid username or password'), host(req, 'AuthController', 'login'));

  const entry = captured.entries[0];
  assert.equal(entry.action, 'auth.login');
  assert.equal(entry.actorUsername, 'admin');
  assert.equal(JSON.stringify(captured.events[0]).includes('super-secret'), false);
  assert.equal((captured.events[0].envelope?.requestPayload as Record<string, unknown>).password, '<redacted>');
});

test('a failed read is recorded in the trace tier, not the chain', async () => {
  const { filter: exceptions, captured } = filter();
  const req = { method: 'GET', originalUrl: '/api/assets', user: { id: 4, username: 'viewer', workspaceId: 1 } };

  await exceptions.catch(new ForbiddenException('Insufficient role'), host(req, 'AssetsController', 'list'));

  assert.equal(captured.entries.length, 0);
  assert.equal(captured.traces.length, 1);
  assert.equal(captured.events[0].integrity, 'observed');
  assert.equal(captured.traces[0].eventKey, 'assets.list');
});

test('a guard rejection keeps the auth route name when Nest supplies no controller context', async () => {
  const { filter: exceptions, captured } = filter();
  const req = { method: 'POST', originalUrl: '/api/auth/login', body: { username: 'admin' } };

  await exceptions.catch(new UnauthorizedException('Invalid username or password'), host(req, '', ''));

  assert.equal(captured.entries[0].action, 'auth.login');
  assert.equal(captured.events[0].eventName, 'auth.login');
});

test('a guard rejection on a normal route falls back to the verb', async () => {
  const { filter: exceptions, captured } = filter();
  const req = { method: 'PUT', originalUrl: '/api/assets/42?q=x' };

  await exceptions.catch(new UnauthorizedException('Invalid token'), host(req, '', ''));

  assert.equal(captured.entries[0].action, 'http.put');
  assert.equal(captured.events[0].eventName, 'http.put');
});

test('an unhandled error becomes a 500 entry named by its class, not its message', async () => {
  const { filter: exceptions, captured } = filter();
  const req = { method: 'GET', originalUrl: '/api/assets' };

  await exceptions.catch(new Error('connection string leaked?'), host(req));

  assert.equal(captured.events[0].errorClass, 'Error');
  assert.equal(JSON.stringify(captured.events[0]).includes('connection string leaked'), false);
  assert.equal(JSON.stringify(captured.traces[0]).includes('connection string leaked'), false);
});
