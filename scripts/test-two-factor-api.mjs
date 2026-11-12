import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';

const baseUrl = (process.argv[2] || 'http://127.0.0.1:3100').replace(/\/+$/, '');
const adminUsername = process.env.CVEM_TEST_ADMIN_USER || 'admin';
const adminPassword = process.env.CVEM_TEST_ADMIN_PASSWORD || '';

async function request(path, options = {}, token) {
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  const body = await response.json().catch(() => null);
  return { response, body };
}

function decodeBase32(value) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0;
  let accumulator = 0;
  const output = [];
  for (const char of value.toUpperCase().replace(/=+$/, '')) {
    const index = alphabet.indexOf(char);
    if (index < 0) throw new Error('Invalid base32 secret in test response');
    accumulator = (accumulator << 5) | index;
    bits += 5;
    if (bits >= 8) {
      output.push((accumulator >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(output);
}

function totp(secret) {
  const counter = Math.floor(Date.now() / 30_000);
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac('sha1', decodeBase32(secret)).update(message).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = ((digest[offset] & 0x7f) << 24)
    | ((digest[offset + 1] & 0xff) << 16)
    | ((digest[offset + 2] & 0xff) << 8)
    | (digest[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, '0');
}

let adminToken = process.env.CVEM_TEST_ADMIN_TOKEN || '';
if (!adminToken) {
  if (!adminPassword) {
    throw new Error(
      'Set CVEM_TEST_ADMIN_PASSWORD or CVEM_TEST_ADMIN_TOKEN to run the live two-factor API check.',
    );
  }
  const adminLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: adminUsername, password: adminPassword }),
  });
  assert.equal(adminLogin.response.status, 200, 'test admin login failed');
  assert.ok(adminLogin.body?.accessToken, 'test admin must not already require an MFA challenge');
  adminToken = adminLogin.body.accessToken;
}

const username = `mfa-test-${Date.now().toString(36)}`;
const password = `T-${randomBytes(16).toString('hex')}`;
let userId = null;

try {
  const created = await request('/api/users', {
    method: 'POST',
    body: JSON.stringify({
      username,
      password,
      displayName: 'MFA API Test',
      role: 'viewer',
      mfaRequired: true,
    }),
  }, adminToken);
  assert.equal(created.response.status, 201, 'temporary user creation failed');
  userId = created.body.id;
  assert.equal(created.body.mfaRequired, true);
  assert.equal(JSON.stringify(created.body).includes('mfa_secret'), false);

  const firstLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  assert.equal(firstLogin.response.status, 200);
  assert.equal(firstLogin.body.mfaSetupRequired, true);
  assert.equal('accessToken' in firstLogin.body, false);

  const provision = await request('/api/auth/login/setup/start', {
    method: 'POST',
    body: JSON.stringify({ challengeToken: firstLogin.body.challengeToken }),
  });
  assert.equal(provision.response.status, 200);
  assert.match(provision.body.qrCodeDataUrl, /^data:image\/png;base64,/);

  const enrollment = await request('/api/auth/login/setup/confirm', {
    method: 'POST',
    body: JSON.stringify({
      challengeToken: firstLogin.body.challengeToken,
      code: totp(provision.body.secret),
    }),
  });
  assert.equal(enrollment.response.status, 200);
  assert.equal(enrollment.body.user.mfaEnabled, true);
  assert.equal(enrollment.body.recoveryCodes.length, 10);
  const recoveryCode = enrollment.body.recoveryCodes[0];

  const secondLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  assert.equal(secondLogin.body.mfaRequired, true);
  const verified = await request('/api/auth/login/verify', {
    method: 'POST',
    body: JSON.stringify({
      challengeToken: secondLogin.body.challengeToken,
      code: recoveryCode,
    }),
  });
  assert.equal(verified.response.status, 200);
  assert.ok(verified.body.accessToken);

  const replay = await request('/api/auth/login/verify', {
    method: 'POST',
    body: JSON.stringify({
      challengeToken: secondLogin.body.challengeToken,
      code: recoveryCode,
    }),
  });
  assert.equal(replay.response.status, 401);

  console.log('PASS live API enrollment challenge, TOTP confirmation, recovery login, and replay rejection');
} finally {
  if (userId) {
    const removed = await request(`/api/users/${userId}`, { method: 'DELETE' }, adminToken);
    assert.equal(removed.response.status, 204, 'temporary test user cleanup failed');
  }
}
