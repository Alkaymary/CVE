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
const username = `dash_${rand}`;
const password = 'Dash-check-1';

// Create an app account with one workspace.
const signup = await call('POST', '/api/signup', {
  firstName: 'Dash', lastName: 'Board', birthDate: '1990-01-01', nationality: 'IQ',
  addressLine: 'Baghdad', phone: '+964 700 000 0000', email: `dash_${rand}@example.test`,
  username, password, workspaceName: `Dash Co ${rand}`, businessAddress: 'Baghdad',
  businessWebsite: 'https://dash.example', businessPhone: '+964 700 111 1111', planCode: 'free',
});
const consoleLogin = await call('POST', '/api/console/auth/login', {
  username: envValue('CONSOLE_ADMIN_USER'), password: envValue('CONSOLE_ADMIN_PASS'),
});
const pending = (await call('GET', '/api/console/signups', undefined, consoleLogin.body?.accessToken)).body
  ?.find((row) => row.username === username);
const approve = pending
  ? await call('POST', `/api/console/signups/${pending.id}/approve`, {}, consoleLogin.body?.accessToken)
  : null;

// Browser: sign in, land on the dashboard, create a second workspace, open it.
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));

await page.goto(base + '/#login', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await page.fill('#login-user', username);
await page.fill('#login-pass', password);
await page.click('#login-go');
await page.waitForTimeout(3200);

const landedHash = await page.evaluate(() => window.location.hash);
const cardsBefore = await page.locator('.ws-card').count();
await page.screenshot({ path: 'site/.shots/90-workspaces-dashboard.png' });

await page.click('#ws-create');
await page.waitForTimeout(300);
await page.fill('#ws-name', `Second Co ${rand}`);
const newName = `Second Co ${rand}`;
await page.click('#ws-create-go');
await page.waitForTimeout(2500);
const afterCreateHash = await page.evaluate(() => window.location.hash);
const activeScope = await page.evaluate(() => localStorage.getItem('cvem-workspace'));

await page.goto(base + '/#workspaces', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const cardsAfter = await page.locator('.ws-card').count();

console.log(JSON.stringify({
  signup: signup.status,
  approve: approve?.status,
  workspaceId: approve?.body?.workspaceId,
  landedHash,
  cardsBefore,
  createdName: newName,
  afterCreateHash,
  activeScope,
  cardsAfter,
  consoleErrors: errors,
  username,
}, null, 2));

await browser.close();
