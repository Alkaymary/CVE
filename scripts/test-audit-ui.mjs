#!/usr/bin/env node
/** Isolated browser smoke test for the audit trail screen. All API calls are mocked. */
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const artifacts = join(process.env.LOCALAPPDATA || process.env.TEMP || root, 'Temp', 'opencode', 'cvem-audit-qa');
mkdirSync(artifacts, { recursive: true });

const hash = (letter) => letter.repeat(64);
const entries = [
  {
    id: 3, workspaceId: 1, actorUserId: 7, actorUsername: 'analyst',
    action: 'assets.suspend', targetType: 'asset', targetId: '42', outcome: 'success', reason: null,
    metadata: { path: '/api/assets/42/suspend', method: 'POST', status: 200, category: 'write', durationMs: 12 },
    ipAddress: '10.0.0.4', prevHash: hash('b'), hash: hash('c'), createdAt: '2026-11-06T10:00:00.000Z',
  },
  {
    id: 2, workspaceId: 1, actorUserId: null, actorUsername: 'probe',
    action: 'auth.login', targetType: 'user', targetId: null, outcome: 'failure', reason: null,
    metadata: { path: '/api/auth/login', method: 'POST', status: 401, category: 'auth', durationMs: 5 },
    ipAddress: '10.0.0.9', prevHash: hash('a'), hash: hash('b'), createdAt: '2026-11-06T09:59:00.000Z',
  },
  {
    id: 1, workspaceId: 1, actorUserId: 7, actorUsername: 'analyst',
    action: 'http.get', targetType: 'asset', targetId: null, outcome: 'success', reason: null,
    metadata: { path: '/api/assets', method: 'GET', status: 200, category: 'read', durationMs: 3 },
    ipAddress: '10.0.0.4', prevHash: '', hash: hash('a'), createdAt: '2026-11-06T09:58:00.000Z',
  },
];
const actors = [
  { actorUserId: 7, actorUsername: 'analyst', count: 2, lastAt: '2026-11-06T10:00:00.000Z' },
  { actorUserId: null, actorUsername: 'probe', count: 1, lastAt: '2026-11-06T09:59:00.000Z' },
];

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

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on('pageerror', (error) => errors.push(error.message));
await page.route('**/api/**', async (route) => {
  const request = route.request();
  const url = new URL(request.url());
  let body = {};
  if (url.pathname === '/api/audit') {
    const category = url.searchParams.get('category');
    const actorUserId = url.searchParams.get('actorUserId');
    const outcome = url.searchParams.get('outcome');
    const filtered = entries.filter((entry) => (
      (!category || entry.metadata.category === category)
      && (!actorUserId || String(entry.actorUserId) === actorUserId)
      && (!outcome || entry.outcome === outcome)
    ));
    body = { entries: filtered, nextBefore: null };
    requests.push({ path: url.pathname, query: url.search });
  } else if (url.pathname === '/api/audit/actors') {
    body = actors;
  } else if (url.pathname === '/api/workspaces') {
    body = [{ id: 1, name: 'Default workspace', isDefault: true, userCount: 2, assetCount: 2 }];
  } else if (url.pathname === '/api/auth/2fa/status') {
    body = { enabled: false, required: false, recoveryCodesRemaining: 0 };
  } else if (url.pathname === '/api/ai/status') {
    body = { configured: false };
  } else if (url.pathname === '/api/sync/status') {
    body = { running: false };
  } else if (url.pathname === '/api/audit/verify') {
    body = { ok: true, checked: 3, legacy: 0, brokenAt: null, reason: null };
  }
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
});

await page.addInitScript(() => {
  localStorage.setItem('cvem-lang', 'en');
  localStorage.setItem('cvem-token', 'fixture-only');
  localStorage.setItem('cvem-user', JSON.stringify({ id: 1, username: 'admin', displayName: 'Administrator', role: 'admin', permissions: ['*'], scopeAll: true }));
});
await page.goto(`${origin}/#audit`);
await page.locator('#audit-body table').waitFor();

check(await page.locator('#audit-body tbody tr').count(), 3, 'three audit rows rendered');
check(await page.locator('#audit-body .audit-cat-read').count(), 1, 'read category badge');
check(await page.locator('#audit-body .audit-cat-auth').count(), 1, 'auth category badge');
check(await page.locator('#audit-body .audit-outcome-failure').count(), 1, 'failure outcome badge');
check(await page.locator('.audit-filters [data-audit-menu]').count(), 4, 'four filter menus');
await page.screenshot({ path: join(artifacts, 'audit-desktop.png'), fullPage: true });

await page.locator('[data-audit-menu="category"] summary').click();
await page.locator('[data-audit-option="category"][data-value="auth"]').click();
await page.waitForTimeout(250);
check(
  requests.some((entry) => entry.query.includes('category=auth')),
  true,
  'category filter sent to the API',
);
check(await page.locator('#audit-body tbody tr').count(), 1, 'category filter narrowed the table');
check(await page.locator('#audit-body tbody tr').first().innerText().then((text) => text.includes('auth.login')), true, 'remaining row is the sign-in');

await page.locator('[data-audit-menu="category"] summary').click();
await page.locator('[data-audit-option="category"][data-value=""]').click();
await page.waitForTimeout(250);
await page.locator('[data-audit-menu="actor"] summary').click();
await page.locator('[data-audit-option="actor"][data-value="7"]').click();
await page.waitForTimeout(250);
check(
  requests.some((entry) => entry.query.includes('actorUserId=7')),
  true,
  'actor filter sent to the API',
);
check(await page.locator('#audit-body tbody tr').count(), 2, 'actor filter narrowed the table');

await page.locator('[data-audit-menu="scope"] summary').click();
await page.locator('[data-audit-option="scope"][data-value="all"]').click();
await page.waitForTimeout(250);
check(requests.some((entry) => entry.query.includes('scope=all')), true, 'global scope sent to the API');
check(await page.locator('#audit-body thead th').count(), 7, 'the global view adds the department column');
check(await page.locator('#audit-body tbody tr').count(), 2, 'the actor filter still applies inside the global scope');

const suspendedRow = page.locator('#audit-body tbody tr').first();
await suspendedRow.locator('[data-audit-entry]').click();
await page.locator('.modal-overlay .modal').waitFor();
const detail = await page.locator('.modal-overlay .modal').innerText();
check(detail.includes('/api/assets/42/suspend'), true, 'detail shows the request path');
check(detail.includes('10.0.0.4'), true, 'detail shows the client address');
check(detail.includes('assets.suspend'), true, 'detail shows the action');
await page.waitForTimeout(350);
await page.screenshot({ path: join(artifacts, 'audit-detail.png') });
await page.keyboard.press('Escape');
await page.waitForTimeout(150);
check(await page.locator('.modal-overlay').count(), 0, 'Escape closes the detail dialog');
check(
  await page.evaluate(() => Boolean(document.activeElement && document.activeElement.hasAttribute('data-audit-entry'))),
  true,
  'focus returns to the row control after the dialog closes',
);

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(250);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
check(overflow <= 1, true, 'no horizontal overflow at 390px');
const tableScroll = await page.evaluate(() => {
  const wrap = document.querySelector('#audit-body .table-wrap');
  return wrap ? { overflowX: getComputedStyle(wrap).overflowX, scrollable: wrap.scrollWidth > wrap.clientWidth } : null;
});
check(tableScroll?.overflowX, 'auto', 'the table scrolls inside its own viewport');
check(tableScroll?.scrollable, true, 'the wide table can be scrolled to its last column');
await page.screenshot({ path: join(artifacts, 'audit-mobile.png'), fullPage: true });

check(errors, [], 'no page errors');

await browser.close();
server.close();
console.log(`audit UI: ${assertions}/${assertions} assertions passed`);
