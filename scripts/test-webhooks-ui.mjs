#!/usr/bin/env node
/** Isolated browser regression tests: every API request is mocked; no webhook is sent. */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const require = createRequire(import.meta.url);
require('ts-node/register/transpile-only');
const { WEBHOOK_EVENTS } = require('../src/modules/delivery/webhook-events.ts');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const artifacts = join(process.env.LOCALAPPDATA || process.env.TEMP || root, 'Temp', 'opencode', 'cvem-webhooks-qa');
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
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let assertions = 0;
const check = (actual, expected, message) => { assert.deepEqual(actual, expected, message); assertions += 1; };
const requests = [];
const errors = [];
let failCreate = false;
let failLoad = false;
let apiDelay = 0;
const makeItems = () => [
  { id: 1, name: 'Security ticketing', url: 'https://tickets.example.org/hooks/cvem', active: true, events: ['finding.created', 'finding.updated'], consecutiveFailures: 0 },
  { id: 2, name: 'Asset inventory', url: 'https://inventory.example.org/api/events', active: false, events: ['asset.created'], consecutiveFailures: 2, disabledReason: 'Paused by operator' },
  { id: 3, name: 'Audit archive', url: 'https://audit.example.org/cvem', active: true, events: [], consecutiveFailures: 0 },
];
let items = makeItems();
const deliveries = [
  { subscriptionId: 1, deliveryId: 'fixture-delivery-1', event: 'finding.created', status: 'delivered', attempts: 1, maxAttempts: 8, responseStatus: 204, createdAt: '2026-10-24T10:00:00.000Z', deliveredAt: '2026-10-24T10:00:01.000Z' },
  { subscriptionId: 2, deliveryId: 'fixture-delivery-2', event: 'asset.created', status: 'dead', attempts: 8, maxAttempts: 8, responseStatus: 503, lastError: 'Receiver unavailable', createdAt: '2026-10-24T09:00:00.000Z' },
];

async function mock(page) {
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    const payload = request.postDataJSON();
    requests.push({ path: url.pathname, method, payload });
    let body = {};
    let status = 200;
    if (url.pathname === '/api/delivery/events') body = WEBHOOK_EVENTS;
    else if (url.pathname === '/api/delivery/stats') body = { total: 2, delivered: 1, pending: 0, delivering: 0, dead: 1 };
    else if (url.pathname === '/api/delivery/deliveries') body = deliveries;
    else if (url.pathname === '/api/delivery/subscriptions') {
      if (method === 'GET') { body = items; if (failLoad) { status = 503; body = { message: 'Fixture load failure' }; } }
      else if (method === 'POST') {
        if (apiDelay) await new Promise((resolve) => setTimeout(resolve, apiDelay));
        status = failCreate ? 400 : 201;
        body = failCreate ? { message: 'Fixture destination rejected' } : { subscription: { id: 4, active: true, ...payload }, secret: 'fixture-only-not-a-real-signing-secret' };
      }
    } else if (/\/subscriptions\/\d+$/.test(url.pathname)) {
      const id = Number(url.pathname.split('/').pop());
      if (method === 'DELETE') items = items.filter((item) => item.id !== id);
      body = items.find((item) => item.id === id) || {};
    } else if (/\/subscriptions\/\d+\/(enable|disable)$/.test(url.pathname)) {
      const id = Number(url.pathname.split('/').at(-2));
      items.find((item) => item.id === id).active = url.pathname.endsWith('/enable');
    } else if (url.pathname.endsWith('/retry')) body = { retried: true };
    else if (url.pathname.endsWith('/rotate-secret')) body = { secret: 'fixture-only-rotated-secret' };
    else if (url.pathname.includes('/assets') || url.pathname.includes('/runs') || url.pathname.includes('/cves')) body = [];
    await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

async function open(page, path = '', lang = 'en', role = 'admin') {
  await page.addInitScript(({ lang, role }) => {
    localStorage.setItem('cvem-lang', lang);
    localStorage.setItem('cvem-token', 'fixture-only');
    localStorage.setItem('cvem-user', JSON.stringify({ id: 99, username: 'ui-test', displayName: 'UI test', role }));
  }, { lang, role });
  await page.goto(`${origin}/#integrations/webhooks${path}`);
  await page.locator(path ? '#wh-form' : '#wh-endpoints').waitFor();
  await page.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
}

async function snapshot(page, name) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: join(artifacts, `${name}.png`), fullPage: true });
  // Static snapshots use the actual DOM/styles for repository design gates.
  const html = await page.evaluate(() => {
    const main = document.querySelector('#view').cloneNode(true);
    main.onclick = null;
    return `<html lang="${document.documentElement.lang}" dir="${document.documentElement.dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>CVEM webhook UI gate</title></head><body>${main.outerHTML}</body></html>`;
  });
  const css = ['design-tokens.css', 'styles.css', 'webhooks-page.css'].map((file) => readFileSync(join(publicDir, file), 'utf8')).join('\n');
  writeFileSync(join(artifacts, `${name}.html`), '<!doctype html>' + html.replace('</head>', `<style>${css}</style></head>`));
}

async function audit(page, name) {
  if (!await page.evaluate(() => !!window.axe)) await page.addScriptTag({ url: 'https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js' });
  const violations = await page.evaluate(async () => (await axe.run(document.querySelector('#view'), {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
  })).violations.map((item) => ({ id: item.id, impact: item.impact, nodes: item.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })) })));
  check(violations, [], `${name}: axe violations`);
  console.log(`PASS axe: ${name}`);
}

async function fit(page, name) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  check(overflow, false, `${name}: horizontal overflow`);
  const outside = await page.evaluate(() => [...document.querySelectorAll('#view *')].filter((el) => {
    if (!el.checkVisibility() || el.closest('.sr-only')) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 1 && rect.height > 1 && (rect.left < -1 || rect.right > innerWidth + 1);
  }).map((el) => `${el.tagName}.${el.className}`).slice(0, 5));
  check(outside, [], `${name}: content extends outside the viewport`);
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await mock(page);
  await open(page);
  check(await page.locator('.wh-table tbody tr').count(), 3, 'all endpoints');
  check(await page.locator('#view').innerText().then((text) => text.includes('undefined')), false, 'no missing icons or labels');
  await snapshot(page, 'list-desktop');
  await audit(page, 'list');
  await page.locator('[data-filter="paused"]').click();
  check(await page.locator('.wh-table tbody tr').count(), 1, 'paused filter');
  await page.locator('[data-filter="all"]').click();
  await page.locator('#wh-search').fill('ticketing');
  check(await page.locator('.wh-table tbody tr').count(), 1, 'search');
  await page.locator('#wh-search').fill('not-present');
  check(await page.locator('[data-wh="clear"]').count(), 1, 'no results');
  await page.locator('[data-wh="clear"]').click();
  await page.locator('[data-wh="history"][data-id="2"]').click();
  check(await page.locator('.wh-log-row').count(), 1, 'endpoint history');
  await page.locator('[data-wh="retry-delivery"]').click();
  await page.locator('.wh-log-row').waitFor();
  check(requests.some((request) => request.path.endsWith('/fixture-delivery-2/retry')), true, 'delivery retry');
  await page.locator('#wh-tab-activity').focus();
  await page.keyboard.press('Home');
  check(await page.locator('#wh-tab-endpoints').getAttribute('aria-selected'), 'true', 'keyboard tabs');
  await page.locator('.wh-menu').first().locator('summary').click();
  await page.locator('[data-wh="toggle"][data-id="1"]').click();
  await page.waitForFunction(() => document.querySelector('.wh-table tbody tr')?.getAttribute('aria-busy') === 'false');
  check(items[0].active, false, 'pause endpoint');
  await page.locator('.wh-menu').first().locator('summary').click();
  check(await page.locator('[data-wh="toggle"][data-id="1"]').isEnabled(), true, 'row actions recover after save');
  await page.keyboard.press('Escape');
  await page.locator('.wh-menu').last().locator('summary').click();
  await page.locator('[data-wh="test"][data-id="3"]').click();
  await page.locator('#wh-endpoints').waitFor();
  check(requests.some((request) => request.path.endsWith('/subscriptions/3/test')), true, 'explicit test uses existing API');
  await page.locator('.wh-menu').last().locator('summary').click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('[data-wh="rotate"][data-id="3"]').click();
  await page.locator('#integ-secret-value').waitFor();
  await page.keyboard.press('Escape');
  check(await page.locator('#integ-secret-value').count(), 0, 'rotated key dialog closes');

  await page.goto(`${origin}/#integrations/webhooks/new`);
  await page.locator('#wh-form').waitFor();
  await snapshot(page, 'destination-desktop');
  await audit(page, 'destination');
  await page.locator('#wh-form [type="submit"]').click();
  check(await page.locator('#wh-name').getAttribute('aria-invalid'), 'true', 'required name');
  await page.locator('#wh-name').fill('Incident pipeline');
  await page.locator('#wh-url').fill('https://user:password@receiver.example/events');
  await page.locator('#wh-form [type="submit"]').click();
  check(await page.locator('#wh-url').getAttribute('aria-invalid'), 'true', 'embedded credentials rejected');
  await page.locator('#wh-url').fill('https://receiver.example/events');
  await page.locator('#wh-form [type="submit"]').click();
  check(await page.locator('#wh-event-picker').isVisible(), true, 'events step');
  check(await page.locator('.wh-event-choice').count(), 16, 'entire event catalog');
  await page.locator('[data-group="vulnerability"]').click();
  check(await page.locator('[value="vulnerability.created"]').isChecked(), true, 'group selection');
  await page.locator('[data-group="vulnerability"]').click();
  check(await page.locator('[value="vulnerability.created"]').isChecked(), false, 'group deselection');
  await page.locator('#wh-form [type="submit"]').click();
  check(await page.locator('#wh-form-error').isVisible(), true, 'specific mode requires an event');
  await page.locator('[data-category="asset"] > summary').click();
  await page.locator('[value="asset.created"]').check();
  await page.locator('[data-category="auth"] > summary').click();
  await page.locator('[value="auth.login"]').focus();
  await page.keyboard.press('Space');
  check(await page.locator('[value="auth.login"]').isChecked(), true, 'keyboard event selection');
  await page.locator('#wh-event-search').fill('user.created');
  check(await page.locator('.wh-event-choice:visible').count(), 1, 'event search');
  await page.locator('#wh-event-search').fill('');
  await snapshot(page, 'events-desktop');
  await audit(page, 'events');
  await page.locator('#wh-form [type="submit"]').click();
  await snapshot(page, 'review-desktop');
  await audit(page, 'review');
  check(requests.filter((request) => request.path === '/api/delivery/subscriptions' && request.method === 'POST').length, 0, 'no creation before final confirmation');
  await page.locator('[data-wh="previous"]').click();
  check(await page.locator('[value="asset.created"]').isChecked(), true, 'selection preserved on back');
  await page.locator('#wh-form [type="submit"]').click();
  failCreate = true;
  await page.locator('#wh-form [type="submit"]').click();
  await page.locator('#wh-form-error').waitFor({ state: 'visible' });
  check(await page.locator('#wh-form [type="submit"]').isEnabled(), true, 'save error is recoverable');
  check(await page.locator('[data-wh="previous"]').isEnabled(), true, 'back restored after failure');
  failCreate = false;
  apiDelay = 150;
  await page.locator('#wh-form [type="submit"]').click();
  check(await page.locator('#wh-form [type="submit"]').isDisabled(), true, 'pending save disables submit');
  await page.locator('#wh-secret-value').waitFor();
  const created = requests.filter((request) => request.path === '/api/delivery/subscriptions' && request.method === 'POST');
  check(created.length, 2, 'one rejected save and one successful save');
  check(created[1].payload, { name: 'Incident pipeline', url: 'https://receiver.example/events', events: ['asset.created', 'auth.login'] }, 'creation payload');
  check(await page.locator('#wh-secret-value').getAttribute('type'), 'password', 'one-time secret starts masked');
  await audit(page, 'created');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  await page.locator('[data-wh="copy"]').click();
  check(await page.evaluate(() => navigator.clipboard.readText()), 'fixture-only-not-a-real-signing-secret', 'copy one-time secret');
  await page.locator('[data-wh="reveal"]').click();
  check(await page.locator('#wh-secret-value').getAttribute('type'), 'text', 'secret reveal');
  await page.locator('[data-wh="reveal"]').click();
  await page.locator('a[href="#integrations/webhooks"]').last().click();
  await page.locator('#wh-endpoints').waitFor();
  await page.locator('.wh-menu').last().locator('summary').click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('[data-wh="delete"][data-id="3"]').click();
  await page.waitForFunction(() => document.querySelectorAll('.wh-table tbody tr').length === 2);
  check(items.some((item) => item.id === 3), false, 'delete endpoint');
  check(await page.locator('#wh-secret-value').count(), 0, 'secret gone after navigation');
  await page.goto(`${origin}/#integrations/webhooks/edit/1`);
  await page.locator('#wh-name').waitFor();
  check(await page.locator('#wh-name').inputValue(), 'Security ticketing', 'edit prefill');
  await page.locator('#wh-form [type="submit"]').click();
  check(await page.locator('[value="finding.created"]').isChecked(), true, 'edit preselected events');
  await page.locator('[value="all"][name="event-mode"]').check();
  await page.locator('#wh-form [type="submit"]').click();
  await page.locator('#wh-form [type="submit"]').click();
  await page.locator('#wh-endpoints').waitFor();
  check(requests.some((request) => request.method === 'PATCH' && request.path.endsWith('/subscriptions/1') && request.payload.events.length === 0), true, 'all-events update payload');

  for (const lang of ['ar', 'en']) {
    for (const width of [280, 320, 414, 1280]) {
      const responsive = await browser.newPage({ viewport: { width, height: 900 } });
      await mock(responsive);
      await open(responsive, '', lang);
      await fit(responsive, `${lang}/${width}/list`);
      await responsive.addStyleTag({ content: 'html{font-size:125%}' });
      await fit(responsive, `${lang}/${width}/list/scale`);
      if (width === 1280 || width === 414) await snapshot(responsive, `list-${lang}-${width}`);
      await responsive.goto(`${origin}/#integrations/webhooks/new`);
      await responsive.locator('#wh-name').waitFor();
      await responsive.locator('#wh-name').fill('UI test');
      await responsive.locator('#wh-url').fill('https://receiver.example/very-long-destination-path/for-an-external-integration');
      await fit(responsive, `${lang}/${width}/destination`);
      await responsive.locator('#wh-form [type="submit"]').click();
      await fit(responsive, `${lang}/${width}/events`);
      await responsive.locator('[data-category="user"] > summary').click();
      await responsive.locator('[value="user.created"]').check();
      await responsive.locator('#wh-form [type="submit"]').click();
      await fit(responsive, `${lang}/${width}/review`);
      if (width === 1280 || width === 414) await snapshot(responsive, `review-${lang}-${width}`);
      await responsive.close();
    }
  }

  const viewer = await browser.newPage();
  await mock(viewer);
  await open(viewer, '', 'en', 'viewer');
  check(await viewer.locator('#view a[href$="/new"]').count(), 0, 'viewer cannot add');
  await viewer.goto(`${origin}/#integrations/webhooks/new`);
  await viewer.getByText('You do not have permission to manage webhooks.').waitFor();
  check(await viewer.locator('#wh-form').count(), 0, 'viewer direct route is denied');
  await viewer.close();

  failLoad = true;
  await page.reload();
  await page.locator('.wh-error').waitFor();
  check(await page.locator('.wh-empty').count(), 0, 'loading error is not a false empty state');
  failLoad = false;
  await page.locator('[data-wh="reload"]').last().click();
  await page.locator('#wh-endpoints').waitFor();
  items = [];
  await page.locator('[data-wh="reload"]').click();
  await page.getByRole('heading', { name: 'No webhooks yet' }).waitFor();
  await snapshot(page, 'empty');
  check(errors, [], 'browser exceptions');
  console.log(`PASS ${assertions} browser assertions; artifacts: ${artifacts}`);
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
