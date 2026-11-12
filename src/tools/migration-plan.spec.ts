import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { baselineNames, buildPlan, migrationChecksum, normaliseSql } from './migration-plan';

const FILES = [
  { name: 'migrate-a.sql', sql: 'ALTER TABLE a ADD COLUMN x integer;' },
  { name: 'migrate-b.sql', sql: 'ALTER TABLE b ADD COLUMN y integer;' },
  { name: 'migrate-c.sql', sql: 'ALTER TABLE c ADD COLUMN z integer;' },
];
const ORDER = ['migrate-b.sql', 'migrate-a.sql', 'migrate-c.sql'];

describe('migration plan', () => {
  it('runs pending files in manifest order, not alphabetical order', () => {
    const plan = buildPlan(FILES, ORDER, []);
    assert.deepEqual(plan.pending.map((step) => step.name), [
      'migrate-b.sql',
      'migrate-a.sql',
      'migrate-c.sql',
    ]);
    assert.deepEqual(plan.problems, []);
  });

  it('skips what is already recorded', () => {
    const applied = [{ name: 'migrate-b.sql', checksum: migrationChecksum(FILES[1].sql) }];
    const plan = buildPlan(FILES, ORDER, applied);
    assert.deepEqual(plan.pending.map((step) => step.name), ['migrate-a.sql', 'migrate-c.sql']);
    assert.deepEqual(plan.applied, ['migrate-b.sql']);
  });

  it('refuses to skip a file the manifest does not list', () => {
    const plan = buildPlan([...FILES, { name: 'migrate-new.sql', sql: 'SELECT 1;' }], ORDER, []);
    assert.equal(plan.problems.length, 1);
    assert.match(plan.problems[0], /migrate-new\.sql exists .* not listed/);
  });

  it('refuses when a listed file is missing', () => {
    const plan = buildPlan(FILES.filter((file) => file.name !== 'migrate-c.sql'), ORDER, []);
    assert.equal(plan.problems.length, 1);
    assert.match(plan.problems[0], /migrate-c\.sql is listed .* no matching file/);
  });

  it('refuses a manifest that lists the same file twice', () => {
    const plan = buildPlan(FILES, [...ORDER, 'migrate-a.sql'], []);
    assert.ok(plan.problems.some((problem) => /more than once/.test(problem)));
  });

  it('refuses when an applied file was edited afterwards', () => {
    const applied = [{ name: 'migrate-a.sql', checksum: migrationChecksum('ALTER TABLE a ADD COLUMN old integer;') }];
    const plan = buildPlan(FILES, ORDER, applied);
    assert.ok(plan.problems.some((problem) => /migrate-a\.sql changed after it was applied/.test(problem)));
    assert.deepEqual(plan.applied, [], 'a drifted file is not counted as verified');
  });

  it('refuses when an applied file disappeared', () => {
    const plan = buildPlan(FILES, ORDER, [{ name: 'migrate-gone.sql', checksum: 'abc' }]);
    assert.ok(plan.problems.some((problem) => /migrate-gone\.sql was recorded as applied but its file is gone/.test(problem)));
  });

  it('treats CRLF and a byte-order mark as the same content', () => {
    const lf = 'ALTER TABLE a ADD COLUMN x integer;\n';
    const crlf = '\uFEFFALTER TABLE a ADD COLUMN x integer;\r\n';
    assert.equal(normaliseSql(crlf), normaliseSql(lf));
    assert.equal(migrationChecksum(crlf), migrationChecksum(lf));
  });

  it('changes the checksum when the statement changes', () => {
    assert.notEqual(
      migrationChecksum('ALTER TABLE a ADD COLUMN x integer;'),
      migrationChecksum('ALTER TABLE a ADD COLUMN x bigint;'),
    );
  });
});

describe('baseline selection', () => {
  it('records the whole history when no boundary is given', () => {
    assert.deepEqual(baselineNames(ORDER, null), ORDER);
  });

  it('stops at the boundary so a newer migration still runs', () => {
    const files = [...FILES, { name: 'migrate-new.sql', sql: 'SELECT 1;' }];
    const order = [...ORDER, 'migrate-new.sql'];
    const applied = baselineNames(order, 'migrate-a.sql').map((name) => ({
      name,
      checksum: migrationChecksum(files.find((file) => file.name === name)?.sql ?? ''),
    }));
    const plan = buildPlan(files, order, applied);
    assert.deepEqual(plan.problems, []);
    assert.deepEqual(plan.pending.map((step) => step.name), ['migrate-c.sql', 'migrate-new.sql']);
  });

  it('refuses a boundary that is not in the manifest', () => {
    assert.throws(() => baselineNames(ORDER, 'migrate-nope.sql'), /is not listed/);
  });
});
