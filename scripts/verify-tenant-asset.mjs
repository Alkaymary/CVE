import { readFileSync } from 'node:fs';

const base = process.env.CVEM_BASE || 'http://127.0.0.1:4100';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const rand = Math.random().toString(36).slice(2, 7);
const username = `smoke_asset_${rand}`;
const email = `smoke_asset_${rand}@example.test`;

async function post(path, body, token) {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}
async function get(path, token) {
  const res = await fetch(base + path, {
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

// 1. Signup
const signup = await post('/api/signup', {
  firstName: 'Smoke',
  lastName: 'Asset',
  birthDate: '1990-01-01',
  nationality: 'IQ',
  addressLine: 'Baghdad',
  phone: '+964 700 000 0000',
  email,
  username,
  password: 'Smoke-asset-1',
  workspaceName: `Smoke Asset Co ${rand}`,
  businessAddress: 'Baghdad',
  businessWebsite: 'https://smoke.example',
  businessPhone: '+964 700 111 1111',
  planCode: 'free',
});

// 2. Console approve
const consoleLogin = await post('/api/console/auth/login', {
  username: envValue('CONSOLE_ADMIN_USER'),
  password: envValue('CONSOLE_ADMIN_PASS'),
});
const consoleToken = consoleLogin.body?.accessToken;
const list = await get('/api/console/signups', consoleToken);
const pending = (list.body || []).find((row) => row.username === username);
const approve = pending ? await post(`/api/console/signups/${pending.id}/approve`, {}, consoleToken) : null;

// 3. App login
const login = await post('/api/auth/login', { username, password: 'Smoke-asset-1' });
const appToken = login.body?.accessToken;

// 4. Create an asset — this is the request that used to 500.
const asset = appToken ? await post('/api/assets', { name: 'Smoke Asset' }, appToken) : null;

console.log(JSON.stringify({
  signup: signup.status,
  consoleLogin: consoleLogin.status,
  pendingFound: Boolean(pending),
  approve: approve ? { status: approve.status, body: approve.body } : null,
  appLogin: login.status,
  assetCreate: asset ? { status: asset.status, body: asset.body } : null,
  username,
  workspace: `Smoke Asset Co ${rand}`,
}, null, 2));
