import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  isSecretKey,
  payloadFromBody,
  sanitizeHeaders,
  sanitizeJson,
  sanitizeQuery,
  sanitizeUploads,
} from './audit-sanitize';

test('secret keys match whole names, not passengers', () => {
  assert.equal(isSecretKey('password'), true);
  assert.equal(isSecretKey('api_key'), true);
  assert.equal(isSecretKey('refreshToken'), true);
  assert.equal(isSecretKey('passenger'), false);
  assert.equal(isSecretKey('username'), false);
});

test('nested passwords become redacted and the key remains', () => {
  const { value, truncated } = sanitizeJson({
    username: 'admin',
    password: 'super-secret',
    nested: { token: 'abc', host: 'db.internal' },
  });
  assert.equal(truncated, false);
  const row = value as Record<string, unknown>;
  assert.equal(row.username, 'admin');
  assert.equal(row.password, '<redacted>');
  assert.equal((row.nested as Record<string, unknown>).token, '<redacted>');
  assert.equal((row.nested as Record<string, unknown>).host, 'db.internal');
  assert.equal(JSON.stringify(value).includes('super-secret'), false);
});

test('authorization and cookie header values are redacted, keys stay', () => {
  const headers = sanitizeHeaders({
    Authorization: 'Bearer eyJhbGciOi',
    Cookie: 'sid=abc',
    'User-Agent': 'cvem-test',
    Accept: 'application/json',
  });
  assert.equal(headers.Authorization, '<redacted>');
  assert.equal(headers.Cookie, '<redacted>');
  assert.equal(headers['User-Agent'], 'cvem-test');
  assert.equal(headers.Accept, 'application/json');
});

test('query values for token keys are redacted', () => {
  const { query, queryString } = sanitizeQuery('q=nginx&access_token=secret-value');
  assert.equal(query.q, 'nginx');
  assert.equal(query.access_token, '<redacted>');
  assert.equal(queryString.includes('secret-value'), false);
});

test('upload bytes are hashed, never kept', () => {
  const files = sanitizeUploads({
    fieldname: 'logo',
    originalname: 'mark.png',
    mimetype: 'image/png',
    size: 4,
    buffer: Buffer.from('abcd'),
  });
  assert.equal(files.length, 1);
  assert.equal(files[0].name, 'mark.png');
  assert.equal(files[0].sha256?.length, 64);
  assert.equal(JSON.stringify(files).includes('abcd'), false);
});

test('a JSON body is stored after redaction and hashed', () => {
  const result = payloadFromBody({ name: 'web', password: 'x' }, 'application/json');
  assert.equal((result.payload as Record<string, unknown>).name, 'web');
  assert.equal((result.payload as Record<string, unknown>).password, '<redacted>');
  assert.equal(result.sha256?.length, 64);
  assert.equal(result.truncated, false);
});
