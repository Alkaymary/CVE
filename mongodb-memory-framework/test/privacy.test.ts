import assert from 'node:assert/strict';
import test from 'node:test';
import { containsSensitiveData, isEntirelyPrivate, normalizeMemoryContent, normalizeRecallQuery, normalizeTags } from '../src/privacy.js';
import { isMemoryType } from '../src/memory-service.js';

test('removes explicitly private blocks before persistence', () => {
  assert.equal(
    normalizeMemoryContent('Use PostgreSQL. <private>password=hunter2</private> Keep tests colocated.'),
    'Use PostgreSQL. [private content omitted] Keep tests colocated.',
  );
  assert.throws(() => normalizeMemoryContent('<private>secret</private>'), /empty after private sections/);
  assert.equal(isEntirelyPrivate('<private>private text</private>'), true);
});

test('recall queries omit private blocks and code snippets', () => {
  assert.equal(normalizeRecallQuery('remember `private token` architecture <private>secret</private>'), 'remember architecture [private content omitted]');
});

test('blocks credentials from durable memory while allowing private-block redaction', () => {
  assert.equal(containsSensitiveData('Authorization: Bearer abcdefghijklmnop'), true);
  assert.equal(containsSensitiveData('mongodb://user:password@db.example'), true);
  assert.equal(containsSensitiveData('Never store API keys in project memory.'), false);
  assert.throws(() => normalizeMemoryContent('password=hunter2'), /credential or secret/);
  assert.equal(normalizeMemoryContent('Use PostgreSQL. <private>password=hunter2</private>'), 'Use PostgreSQL. [private content omitted]');
});

test('normalizes tags and validates known memory types', () => {
  assert.deepEqual(normalizeTags([' api ', 'api', '', 'backend']), ['api', 'backend']);
  assert.equal(isMemoryType('architecture'), true);
  assert.equal(isMemoryType('unknown'), false);
});
