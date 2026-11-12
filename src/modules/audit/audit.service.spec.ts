import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AuditLogEntity } from '../../core/entities/audit-log.entity';
import { evidenceCsv, evidenceDigest, verifyChain } from './audit.service';

function entry(overrides: Partial<AuditLogEntity> = {}): AuditLogEntity {
  return {
    id: 1,
    workspaceId: 1,
    occurredAt: new Date('2026-10-30T00:00:00.000Z'),
    actorUserId: 2,
    actorUsername: 'analyst',
    actorType: 'user',
    onBehalfOfUserId: null,
    action: 'asset.update',
    category: 'write',
    severity: 'notice',
    source: 'api',
    targetType: 'asset',
    targetId: '7',
    targetLabel: null,
    outcome: 'success',
    reason: null,
    summary: null,
    changes: [],
    requestId: null,
    sessionId: null,
    parentEventId: null,
    metadata: { path: '/api/assets/7' },
    ipAddress: null,
    userAgent: null,
    prevHash: '',
    hash: '',
    hashVersion: 2,
    createdAt: new Date('2026-10-30T00:00:00Z'),
    ...overrides,
  } as AuditLogEntity;
}

/** Re-implements the documented hash so the test does not trust the service. */
function hashFor(row: AuditLogEntity): string {
  const { createHash } = require('node:crypto') as typeof import('node:crypto');
  return createHash('sha256').update(JSON.stringify([
    row.workspaceId,
    row.actorUserId,
    row.actorUsername,
    row.action,
    row.targetType,
    row.targetId,
    row.outcome,
    row.reason,
    row.metadata,
    row.ipAddress,
    row.prevHash,
  ])).digest('hex');
}

/** Version 3 covers the typed columns added by ADR-0028. */
function hashForV3(row: AuditLogEntity): string {
  const { createHash } = require('node:crypto') as typeof import('node:crypto');
  return createHash('sha256').update(JSON.stringify([
    row.workspaceId,
    row.actorUserId,
    row.actorUsername,
    row.actorType,
    row.onBehalfOfUserId,
    row.action,
    row.category,
    row.severity,
    row.source,
    row.targetType,
    row.targetId,
    row.targetLabel,
    row.outcome,
    row.reason,
    row.summary,
    row.changes,
    row.requestId,
    row.sessionId,
    row.parentEventId,
    row.metadata,
    row.ipAddress,
    row.userAgent,
    row.prevHash,
    row.occurredAt.toISOString(),
  ])).digest('hex');
}

function chained(): AuditLogEntity[] {
  const first = entry({ id: 1, action: 'asset.create' });
  first.hash = hashFor(first);
  const second = entry({ id: 2, action: 'asset.update', prevHash: first.hash });
  second.hash = hashFor(second);
  const third = entry({ id: 3, action: 'asset.delete', prevHash: second.hash });
  third.hash = hashFor(third);
  return [first, second, third];
}

test('an untouched chain verifies', () => {
  const rows = chained();
  assert.deepEqual(verifyChain(rows), { ok: true, checked: 3, legacy: 0, brokenAt: null, reason: null });
});

test('editing an audited field breaks the chain', () => {
  const rows = chained();
  rows[1].reason = 'silently rewritten';
  const result = verifyChain(rows);
  assert.equal(result.ok, false);
  assert.equal(result.brokenAt, 2);
  assert.match(String(result.reason), /hash does not match/);
});

test('removing an entry breaks the chain at the next row', () => {
  const rows = chained();
  const withoutMiddle = [rows[0], rows[2]];
  const result = verifyChain(withoutMiddle);
  assert.equal(result.ok, false);
  assert.equal(result.brokenAt, 3);
  assert.match(String(result.reason), /prev_hash/);
});

test('an empty department has a valid empty chain', () => {
  assert.deepEqual(verifyChain([]), { ok: true, checked: 0, legacy: 0, brokenAt: null, reason: null });
});
test('the evidence digest is stable and changes with the period or the entries', () => {
  const hashes = ['a'.repeat(64), 'b'.repeat(64)];
  const first = evidenceDigest(1, '2026-10-01', '2026-10-31', hashes);
  const again = evidenceDigest(1, '2026-10-01', '2026-10-31', hashes);
  assert.equal(first, again);
  assert.equal(first.length, 64);
  assert.notEqual(first, evidenceDigest(2, '2026-10-01', '2026-10-31', hashes));
  assert.notEqual(first, evidenceDigest(1, '2026-10-02', '2026-10-31', hashes));
  assert.notEqual(first, evidenceDigest(1, '2026-10-01', '2026-10-31', [...hashes].reverse()));
});

test('the CSV export quotes fields that contain separators or quotes', () => {
  const csv = evidenceCsv({
    formatVersion: 2,
    workspaceId: 1,
    department: { id: 1, name: 'Payments', schemaName: 'ws_1', status: 'active' },
    generatedAt: '2026-10-30T00:00:00.000Z',
    generatedBy: { id: 1, username: 'admin' },
    from: null,
    to: null,
    entries: [{
      id: 1,
      workspaceId: 1,
      actorUserId: 1,
      actorUsername: 'admin',
      action: 'project.create',
      targetType: 'project',
      targetId: '7',
      outcome: 'success',
      reason: 'needs, a "quoted" reason',
      metadata: {},
      ipAddress: null,
      prevHash: '',
      hash: 'f'.repeat(64),
      createdAt: new Date('2026-10-30T00:00:00.000Z'),
    }],
    counts: { 'project.create': 1 },
    chain: { ok: true, checked: 1, brokenAt: null, reason: null },
    manifest: { algorithm: 'sha256', entryCount: 1, digest: 'x' },
  });
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^id,occurred_at,recorded_at,workspace,actor_user_id/);
  assert.match(lines[1], /"needs, a ""quoted"" reason"/);
});
test('rows written before stable-JSON hashing are reported as legacy, not silently trusted', () => {
  const rows = chained();
  rows[0].hashVersion = null;
  const result = verifyChain(rows);
  assert.equal(result.ok, true);
  assert.equal(result.legacy, 1);
});
function chainedV3(): AuditLogEntity[] {
  const first = entry({ id: 1, hashVersion: 3, action: 'asset.create', category: 'write', severity: 'notice' });
  first.hash = hashForV3(first);
  const second = entry({ id: 2, hashVersion: 3, prevHash: first.hash, action: 'auth.login', category: 'auth', severity: 'notice' });
  second.hash = hashForV3(second);
  return [first, second];
}

test('a version-3 chain verifies and protects the typed columns', () => {
  const rows = chainedV3();
  assert.deepEqual(verifyChain(rows), { ok: true, checked: 2, legacy: 0, brokenAt: null, reason: null });

  rows[1].severity = 'info';
  const result = verifyChain(rows);
  assert.equal(result.ok, false);
  assert.equal(result.brokenAt, 2);
});

test('a ranged check starts from the entry before the period', () => {
  const rows = chainedV3();
  // Verifying only the second row must seed the check with the first hash,
  // otherwise every period export would report a false break.
  assert.equal(verifyChain([rows[1]], rows[0].hash).ok, true);
  assert.equal(verifyChain([rows[1]]).ok, false);
});
