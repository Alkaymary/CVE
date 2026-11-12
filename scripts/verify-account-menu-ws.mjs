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
const username = `menu_${rand}`;
const password = 'Menu-check-1';

const signup = await call('POST', '/api/signup', {
  firstName: 'Menu', lastName: 'Check', birthDate: '1990-01-01', nationality: 'IQ',
  addressLine: 'Baghdad', phone: '+964 700 000 0000', email: `menu_${rand}@example.test`,
  username, password, workspaceName: `Menu Co ${rand}`, businessAddress: 'Baghdad',
  businessWebsite: 'https://menu.example', businessPhone: '+964 700 111 1111', planCode: 'free',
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
await page.waitForTimeout(3200);

const noModal = (await page.locator('.ws-chooser').count()) === 0;
const noPanel = (await page.locator('#main-workspaces').count()) === 0;

// Open the account menu and create a workspace from it.
await page.click('#account-toggle');
await page.waitForTimeout(500);
const menuOpen = await page.isVisible('#account-menu');
const wsRows = await page.locator('#account-menu .account-ws').count();
await page.click('#ws-create-toggle');
await page.waitForTimeout(300);
const formVisible = await page.isVisible('#ws-create-form');
await page.fill('#ws-create-name', `Menu Second ${rand}`);
await page.click('#ws-create-submit');
await page.waitForTimeout(2500);
const scope = await page.evaluate(() => localStorage.getItem('cvem-workspace'));
const menuClosed = (await page.locator('#account-menu:visible').count()) === 0;

// Reopen the menu: the new workspace must be listed and checked.
await page.click('#account-toggle');
await page.waitForTimeout(600);
const rowsAfter = await page.locator('#account-menu .account-ws[data-ws]').count();
const checkedText = ((await page.locator('#account-menu .account-ws[aria-checked="true"]').first().textContent()) || '').replace(/\s+/g, ' ').trim();
await page.screenshot({ path: 'site/.shots/93-account-menu-workspaces.png' });

console.log(JSON.stringify({
  signup: signup.status,
  approve: approve?.status,
  noModal,
  noPanel,
  menuOpen,
  wsRows,
  formVisible,
  scope,
  menuClosed,
  rowsAfter,
  checkedText,
  consoleErrors: errors,
  username,
}, null, 2));

await browser.close();
