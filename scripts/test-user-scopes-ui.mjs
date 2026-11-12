#!/usr/bin/env node
/** Isolated browser smoke test for sub-accounts, permissions and asset scopes. All API calls are mocked. */
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const require = createRequire(import.meta.url);
require('ts-node/register/transpile-only');
const { PERMISSION_CATALOG, ROLE_PRESETS } = require('../src/modules/auth/permissions.ts');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const artifacts = join(process.env.LOCALAPPDATA || process.env.TEMP || root, 'Temp', 'opencode', 'cvem-user-scopes-qa');
mkdirSync(artifacts, { recursive: true });

const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = resolve(publicDir, `.${pathname === '/' ? '/index.html' : pathname}`);
  if (!file.startsWith(publicDir + '/') && !file.startsWith(publicDir + '\\')) { res.writeHead(403).end(); return; }
  try {
    const types = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.png': 'image/png' };
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    res.end(readFileSync(file));
  } catch { res.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: 'chrome', headless: true });

let assertions = 0;
const check = (actual, expected, message) => { assert.deepEqual(actual, expected, message); assertions += 1; };
const requests = [];
const errors = [];
const users = [
  { id: 1, username: 'admin', displayName: 'Administrator', role: 'admin', isActive: true, mfaEnabled: true, mfaRequired: false, parentUserId: null, permissions: ['*'], scopeAll: true },
  { id: 5, username: 'portal-analyst', displayName: 'Portal analyst', role: 'viewer', isActive: true, mfaEnabled: false, mfaRequired: false, parentUserId: 1, permissions: ['assets:view', 'findings:view'], scopeAll: false },
];
const topology = {
  containers: [{
    id: 1,
    name: 'Production',
    services: [{ id: 4, name: 'Web', containerId: 1, tasks: [{ id: 6, name: 'Login', serviceId: 4, assets: [] }], assets: [] }],
    assets: [],
  }],
  unassigned: [],
  edges: [],
};

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on('pageerror', (error) => errors.push(error.message));
await page.route('**/api/**', async (route) => {
  const request = route.request();
  const url = new URL(request.url());
  const method = request.method();
  const payload = request.postDataJSON();
  requests.push({ path: url.pathname, method, payload, workspaceHeader: request.headers()['x-workspace-id'] });
  let body = {};
  let status = 200;
  if (url.pathname === '/api/users/permissions') body = { permissions: PERMISSION_CATALOG, presets: ROLE_PRESETS };
  else if (url.pathname === '/api/workspaces') body = [
    { id: 1, name: 'Default workspace', isDefault: true, userCount: 2, assetCount: 2 },
    { id: 2, name: 'Second workspace', isDefault: false, userCount: 0, assetCount: 0 },
  ];
  else if (url.pathname === '/api/users' && method === 'GET') body = users;
  else if (url.pathname === '/api/users' && method === 'POST') { status = 201; body = { id: 9, ...payload, permissions: payload.permissions, scopeAll: payload.scopeAll }; }
  else if (url.pathname === '/api/users/9/scopes') body = { scopeAll: payload?.scopeAll ?? false, assetIds: payload?.assetIds ?? [], topology: payload?.topology ?? [] };
  else if (url.pathname === '/api/users/5/scopes' && method === 'GET') body = { scopeAll: false, assetIds: [17], topology: [{ kind: 'service', refId: 4 }] };
  else if (url.pathname === '/api/users/5/scopes' && method === 'PUT') body = payload;
  else if (url.pathname === '/api/users/5') body = { ...users[1], ...payload };
  else if (url.pathname === '/api/workspaces' && method === 'POST') { status = 201; body = { id: 3, ...payload, isDefault: false, userCount: 0, assetCount: 0 }; }
  else if (url.pathname === '/api/workspaces/overview') body = [
    { id: 1, name: 'Default workspace', isDefault: true, userCount: 2, assetCount: 2, findings: 5, openFindings: 3, criticalOpen: 1, lastActivityAt: '2026-10-28T09:00:00.000Z', databaseName: null, provisionStatus: 'pending', provisionedAt: null, provisionError: null, createdAt: '2026-10-20T09:00:00.000Z' },
    { id: 2, name: 'Second workspace', isDefault: false, userCount: 0, assetCount: 0, findings: 0, openFindings: 0, criticalOpen: 0, lastActivityAt: null, databaseName: 'cvem_ws_2', provisionStatus: 'ready', provisionedAt: '2026-10-28T08:00:00.000Z', provisionError: null, createdAt: '2026-10-21T09:00:00.000Z' },
  ];
  else if (url.pathname === '/api/workspaces/1/provision' && method === 'POST') body = {
    id: 1, name: 'Default workspace', isDefault: true, userCount: 2, assetCount: 2,
    databaseName: 'cvem_ws_1', provisionStatus: 'ready', provisionedAt: '2026-10-28T10:00:00.000Z', provisionError: null, createdAt: '2026-10-20T09:00:00.000Z',
  };
  else if (url.pathname === '/api/assets') body = [
    { id: 17, name: 'portal.example', url: 'https://portal.example', assessment: { certainOpen: 1 } },
    { id: 18, name: 'api.example', url: 'https://api.example', assessment: { certainOpen: 0 } },
  ];
  else if (url.pathname === '/api/topology') body = topology;
  else if (url.pathname === '/api/auth/2fa/status') body = { enabled: false, required: false, recoveryCodesRemaining: 0 };
  else if (url.pathname === '/api/ai/status') body = { configured: false };
  else if (url.pathname === '/api/sync/status') body = { running: false };
  await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
});

await page.addInitScript(() => {
  localStorage.setItem('cvem-lang', 'en');
  localStorage.setItem('cvem-token', 'fixture-only');
  localStorage.setItem('cvem-user', JSON.stringify({ id: 1, username: 'admin', displayName: 'Administrator', role: 'admin', permissions: ['*'], scopeAll: true }));
});
await page.goto(`${origin}/#settings`);
await page.locator('#users-mount .panel').waitFor();
check(await page.locator('#nu-new').count(), 1, 'new account button');
check(await page.locator('#users-body tr').count(), 2, 'user rows');

check(await page.locator('#workspace-switcher').isVisible(), true, 'workspace switcher visible for admin');
await page.locator('#workspace-switcher summary').click();
await page.locator('#workspace-switcher [data-ws="2"]').click();
await page.waitForTimeout(400);
const storedWorkspace = await page.evaluate(() => localStorage.getItem('cvem-workspace'));
check(storedWorkspace, '2', 'workspace selection stored');
check(requests.some((entry) => entry.workspaceHeader === '2'), true, 'workspace header sent on API calls');

await page.locator('#ws-name').fill('Third workspace');
await page.locator('#ws-create').click();
await page.waitForTimeout(300);
const workspaceCreate = requests.find((entry) => entry.path === '/api/workspaces' && entry.method === 'POST');
check(Boolean(workspaceCreate), true, 'workspace creation request sent');
check(workspaceCreate.payload.name, 'Third workspace', 'workspace creation payload');
await page.screenshot({ path: join(artifacts, 'workspaces-panel.png'), fullPage: true });

await page.screenshot({ path: join(artifacts, 'users-list.png'), fullPage: true });

await page.locator('#nu-new').click();
await page.locator('.modal-wide').waitFor();
check(await page.locator('.perm-group').count() > 0, true, 'permission groups rendered');
check(await page.locator('input[name="scope-mode"]').count(), 2, 'scope mode radios');
await page.locator('#nu-name').fill('scoped-user');
await page.locator('#nu-display').fill('Scoped user');
await page.locator('#nu-pass').fill('Scoped-Pass-123');
await page.locator('input[name="scope-mode"][value="selected"]').check();
check(await page.locator('#scope-picker').isVisible(), true, 'scope picker visible');
await page.locator('[data-scope-asset="17"]').check();
await page.locator('[data-scope-kind="service"][data-scope-id="4"]').check();
const modalBox = await page.locator('.modal-wide').boundingBox();
check(modalBox.y >= 0, true, 'modal top is reachable');
check(modalBox.y + modalBox.height <= 900, true, 'modal fits the viewport');
await page.locator('.modal-wide').evaluate((element) => { element.scrollTop = 0; });
await page.screenshot({ path: join(artifacts, 'user-create-modal.png') });
await page.locator('.modal-save').click();
await page.locator('.modal-wide').waitFor({ state: 'detached' });
const createRequest = requests.find((entry) => entry.path === '/api/users' && entry.method === 'POST');
check(Boolean(createRequest), true, 'create request sent');
check(createRequest.payload.scopeAll, false, 'created account is scoped');
check(createRequest.payload.assetIds, [17], 'direct asset grant payload');
check(createRequest.payload.topology, [{ kind: 'service', refId: 4 }], 'topology grant payload');
check(createRequest.payload.workspaceId, 2, 'created account is placed in the selected workspace');
check(Array.isArray(createRequest.payload.permissions), true, 'permissions payload');

await page.locator('button[data-u="access"][data-id="5"]').click();
await page.locator('.modal-wide').waitFor();
check(await page.locator('[data-scope-asset="17"]').isChecked(), true, 'existing asset grant preselected');
check(await page.locator('[data-scope-kind="service"][data-scope-id="4"]').isChecked(), true, 'existing topology grant preselected');
await page.locator('.modal-save').click();
await page.locator('.modal-wide').waitFor({ state: 'detached' });
const scopePut = requests.find((entry) => entry.path === '/api/users/5/scopes' && entry.method === 'PUT');
check(Boolean(scopePut), true, 'scope update sent');
check(scopePut.payload.assetIds, [17], 'scope update keeps the asset grant');
check(errors, [], 'page errors');

await page.goto(`${origin}/#platform`);
await page.locator('#platform-body table').waitFor();
check(await page.locator('#platform-body tbody tr').count(), 2, 'platform dashboard lists workspaces');
check(await page.locator('[data-platform-provision="1"]').count(), 1, 'provision action rendered');
await page.locator('[data-platform-provision="1"]').click();
await page.waitForTimeout(400);
const provisionRequest = requests.find((entry) => entry.path === '/api/workspaces/1/provision' && entry.method === 'POST');
check(Boolean(provisionRequest), true, 'provision request sent');
await page.screenshot({ path: join(artifacts, 'platform-dashboard.png'), fullPage: true });
check(errors, [], 'page errors after platform dashboard');

await browser.close();
server.close();
console.log(`PASS user scopes UI: ${assertions} assertions`);
