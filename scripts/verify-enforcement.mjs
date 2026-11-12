import { readFileSync } from 'node:fs';

const base = process.env.CVEM_BASE || 'http://127.0.0.1:4100';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const rand = Math.random().toString(36).slice(2, 7);
const planCode = `tiny-${rand}`;
const username = `limit_${rand}`;
const email = `limit_${rand}@example.test`;
const password = 'Limit-check-1';

async function call(method, path, body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

// Console session.
const consoleLogin = await call('POST', '/api/console/auth/login', {
  username: envValue('CONSOLE_ADMIN_USER'), password: envValue('CONSOLE_ADMIN_PASS'),
});
const consoleToken = consoleLogin.body?.accessToken;

// A plan that allows exactly one asset.
const plan = await call('POST', '/api/billing/plans', {
  code: planCode,
  name: `Tiny ${rand}`,
  priceMonthly: 5,
  limits: { maxAssets: 1, maxWorkspaces: 1, maxFindings: 10, maxMembers: 1, maxScans: 1, maxSmtpServers: 0, maxEmailSends: 0 },
}, consoleToken);

// Sign up on that plan, approve, and sign in.
const signup = await call('POST', '/api/signup', {
  firstName: 'Limit', lastName: 'Check', birthDate: '1990-01-01', nationality: 'IQ',
  addressLine: 'Baghdad', phone: '+964 700 000 0000', email, username, password,
  workspaceName: `Limit Co ${rand}`, businessAddress: 'Baghdad', businessWebsite: 'https://limit.example',
  businessPhone: '+964 700 111 1111', planCode,
});
const pending = (await call('GET', '/api/console/signups', undefined, consoleToken)).body
  ?.find((row) => row.username === username);
const approve = pending ? await call('POST', `/api/console/signups/${pending.id}/approve`, {}, consoleToken) : null;
const login = await call('POST', '/api/auth/login', { username, password });
const appToken = login.body?.accessToken;

// First asset fits, the second must be refused with 402.
const first = appToken ? await call('POST', '/api/assets', { name: 'First asset' }, appToken) : null;
const second = appToken ? await call('POST', '/api/assets', { name: 'Second asset' }, appToken) : null;
const usage = await call('GET', '/api/billing/usage', undefined, consoleToken);
const row = usage.body?.workspaces?.find((item) => item.workspaceId === approve?.body?.workspaceId);

console.log(JSON.stringify({
  planCreate: plan.status,
  planCode,
  signup: signup.status,
  approve: approve?.status,
  appLogin: login.status,
  firstAsset: first ? { status: first.status, id: first.body?.id } : null,
  secondAsset: second ? { status: second.status, message: second.body?.message } : null,
  usage: row ? { plan: row.planCode, assets: row.usage.assets, limit: row.limits.maxAssets, allowed: row.allowed } : null,
  workspaceId: approve?.body?.workspaceId,
  username,
}, null, 2));
