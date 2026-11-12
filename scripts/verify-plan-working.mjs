import { readFileSync } from 'node:fs';

const base = process.env.CVEM_BASE || 'http://127.0.0.1:4100';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const rand = Math.random().toString(36).slice(2, 7);
const username = `plancheck_${rand}`;
const email = `plancheck_${rand}@example.test`;
const password = 'Plancheck-1';
const workspaceName = `Plan Check ${rand}`;

async function call(method, path, body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

// 1. Sign up choosing the pro plan.
const signup = await call('POST', '/api/signup', {
  firstName: 'Plan', lastName: 'Check', birthDate: '1990-01-01', nationality: 'IQ',
  addressLine: 'Baghdad', phone: '+964 700 000 0000', email, username, password,
  workspaceName, businessAddress: 'Baghdad', businessWebsite: 'https://plancheck.example',
  businessPhone: '+964 700 111 1111', planCode: 'pro',
});

// 2. Console approves it.
const consoleLogin = await call('POST', '/api/console/auth/login', {
  username: envValue('CONSOLE_ADMIN_USER'), password: envValue('CONSOLE_ADMIN_PASS'),
});
const consoleToken = consoleLogin.body?.accessToken;
const pending = (await call('GET', '/api/console/signups', undefined, consoleToken)).body
  ?.find((row) => row.username === username);
const approve = pending
  ? await call('POST', `/api/console/signups/${pending.id}/approve`, {}, consoleToken)
  : null;
const workspaceId = approve?.body?.workspaceId;

// 3. The account signs in and creates an asset.
const login = await call('POST', '/api/auth/login', { username, password });
const appToken = login.body?.accessToken;
const asset = appToken ? await call('POST', '/api/assets', { name: 'Plan Check Asset' }, appToken) : null;

// 4. Usage with the assigned plan.
const usagePro = await call('GET', '/api/billing/usage', undefined, consoleToken);
const rowPro = usagePro.body?.workspaces?.find((item) => item.workspaceId === workspaceId);

// 5. Make the free plan forbid assets, switch the workspace to free, and read again.
await call('PATCH', '/api/billing/plans/free/limits', { maxAssets: 0 }, consoleToken);
const assignFree = await call('POST', '/api/billing/subscriptions', { workspaceId, planCode: 'free' }, consoleToken);
const usageFree = await call('GET', '/api/billing/usage', undefined, consoleToken);
const rowFree = usageFree.body?.workspaces?.find((item) => item.workspaceId === workspaceId);
// Restore the free plan immediately.
await call('PATCH', '/api/billing/plans/free/limits', { maxAssets: 100 }, consoleToken);

console.log(JSON.stringify({
  signup: signup.status,
  approve: approve?.status,
  workspaceId,
  appLogin: login.status,
  assetCreate: asset?.status,
  pro: rowPro ? { plan: rowPro.planCode, limits: rowPro.limits, usage: rowPro.usage, allowed: rowPro.allowed } : null,
  switchedToFree: assignFree.status,
  free: rowFree ? { plan: rowFree.planCode, limitAssets: rowFree.limits.maxAssets, usedAssets: rowFree.usage.assets, allowed: rowFree.allowed, violations: rowFree.violations } : null,
  username,
  workspaceName,
}, null, 2));
