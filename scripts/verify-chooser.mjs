import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const base = 'http://127.0.0.1:4100';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}
async function call(method, path, body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const rand = Math.random().toString(36).slice(2, 7);
const username = `chooser_${rand}`;
const password = 'Chooser-check-1';

const signup = await call('POST', '/api/signup', {
  firstName: 'Chooser', lastName: 'Check', birthDate: '1990-01-01', nationality: 'IQ',
  addressLine: 'Baghdad', phone: '+964 700 000 0000', email: `chooser_${rand}@example.test`,
  username, password, workspaceName: `Chooser Co ${rand}`, businessAddress: 'Baghdad',
  businessWebsite: 'https://chooser.example', businessPhone: '+964 700 111 1111', planCode: 'free',
});
const consoleLogin = await call('POST', '/api/console/auth/login', {
  username: envValue('CONSOLE_ADMIN_USER'), password: envValue('CONSOLE_ADMIN_PASS'),
});
const pending = (await call('GET', '/api/console/signups', undefined, consoleLogin.body?.accessToken)).body
  ?.find((row) => row.username === username);
const approve = pending ? await call('POST', `/api/console/signups/${pending.id}/approve`, {}, consoleLogin.body?.accessToken) : null;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));

await page.goto(base + '/#login', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.fill('#login-user', username);
await page.fill('#login-pass', password);
await page.click('#login-go');
await page.waitForTimeout(3800);

const hash = await page.evaluate(() => window.location.hash);
const dialogVisible = await page.isVisible('.ws-chooser .modal');
const rows = await page.locator('.ws-chooser .ws-row').count();
const sidebarBehind = await page.isVisible('#sidebar');
await page.screenshot({ path: 'site/.shots/92-workspace-chooser.png' });

// Create from the chooser.
await page.click('.ws-chooser #ws-new');
await page.fill('.ws-chooser #ws-new-name', `Chooser Second ${rand}`);
await page.click('.ws-chooser #ws-new-form button[type="submit"]');
await page.waitForTimeout(2400);
const closedAfterCreate = (await page.locator('.ws-chooser').count()) === 0;
const scope = await page.evaluate(() => localStorage.getItem('cvem-workspace'));

// Reopen from the breadcrumb workspace name.
await page.click('#workspace-name');
await page.waitForTimeout(900);
const reopened = await page.isVisible('.ws-chooser .modal');
const rowsAfter = await page.locator('.ws-chooser .ws-row').count();
await page.keyboard.press('Escape');
await page.waitForTimeout(500);
const closedByEscape = (await page.locator('.ws-chooser').count()) === 0;

console.log(JSON.stringify({
  signup: signup.status,
  approve: approve?.status,
  hash,
  dialogVisible,
  rows,
  sidebarBehind,
  closedAfterCreate,
  scope,
  reopened,
  rowsAfter,
  closedByEscape,
  consoleErrors: errors,
  username,
}, null, 2));

await browser.close();
