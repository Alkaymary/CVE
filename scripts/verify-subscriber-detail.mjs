import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';

const consoleBase = process.env.CVEM_SITE || 'http://127.0.0.1:4300';
const apiBase = process.env.CVEM_BASE || 'http://127.0.0.1:4100';
const id = Number(process.env.SUB_ID || 298);

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

async function call(method, path, body, token) {
  const res = await fetch(apiBase + path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const login = await call('POST', '/api/console/auth/login', {
  username: envValue('CONSOLE_ADMIN_USER'),
  password: envValue('CONSOLE_ADMIN_PASS'),
});
const token = login.body?.accessToken;
if (!token) {
  console.error(JSON.stringify({ ok: false, stage: 'login', login }, null, 2));
  process.exit(1);
}

const detail = await call('GET', `/api/billing/subscribers/${id}`, undefined, token);
if (detail.status !== 200 || !detail.body) {
  console.error(JSON.stringify({ ok: false, stage: 'detail', detail }, null, 2));
  process.exit(1);
}

mkdirSync('site/.shots', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

await page.goto(`${consoleBase}/`, { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForSelector('a[data-nav="subscribers"]', { timeout: 20000 });
await page.goto(`${consoleBase}/#/subscribers/${id}`, { waitUntil: 'networkidle' });
await page.waitForSelector('.sid-isc-title', { timeout: 20000 });

const metrics = await page.evaluate(() => {
  const root = document.querySelector('.sid-isc');
  const main = document.querySelector('.main');
  const profile = document.querySelector('#subscriber-preview');
  const workspaces = document.querySelectorAll('.sid-isc-mem').length;
  const history = document.querySelectorAll('[data-history]').length;
  const edit = document.querySelector('#subscriber-edit-button');
  const status = document.querySelector('#subscriber-status-button');
  return {
    hasRoot: Boolean(root),
    title: document.querySelector('.sid-isc-title')?.textContent || null,
    workspaces,
    history,
    hasEdit: Boolean(edit),
    hasStatus: Boolean(status),
    profile: Boolean(profile),
    mainMaxWidth: main ? getComputedStyle(main).maxWidth : null,
    rootWidth: root ? root.getBoundingClientRect().width : 0,
    mainWidth: main ? main.getBoundingClientRect().width : 0,
  };
});

await page.click('#subscriber-edit-button');
await page.waitForSelector('#subscriber-edit-dialog[open]', { timeout: 5000 });
const editOpen = await page.locator('#subscriber-edit-dialog[open]').count();
await page.click('#subscriber-edit-dialog [data-dialog-close]');
await page.waitForTimeout(200);

await page.screenshot({ path: `site/.shots/subscriber-${id}-isc.png`, fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: `site/.shots/subscriber-${id}-isc-mobile.png`, fullPage: true });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
await browser.close();

const fillRatio = metrics.mainWidth ? metrics.rootWidth / metrics.mainWidth : 0;
const ok = metrics.hasRoot
  && metrics.profile
  && metrics.history === 2
  && metrics.hasEdit
  && metrics.hasStatus
  && metrics.mainMaxWidth === 'none'
  && fillRatio >= 0.9
  && editOpen === 1
  && !overflow
  && errors.length === 0;

console.log(JSON.stringify({
  ok,
  fillRatio,
  editOpen,
  overflow,
  errors,
  apiName: detail.body.displayName || detail.body.username,
  workspaceCount: Array.isArray(detail.body.memberships) ? detail.body.memberships.length : 0,
  metrics,
}, null, 2));
process.exit(ok ? 0 : 1);
