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
const username = `home_${rand}`;
const password = 'Home-check-1';

const signup = await call('POST', '/api/signup', {
  firstName: 'Home', lastName: 'Check', birthDate: '1990-01-01', nationality: 'IQ',
  addressLine: 'Baghdad', phone: '+964 700 000 0000', email: `home_${rand}@example.test`,
  username, password, workspaceName: `Home Co ${rand}`, businessAddress: 'Baghdad',
  businessWebsite: 'https://home.example', businessPhone: '+964 700 111 1111', planCode: 'free',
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
await page.waitForTimeout(3400);

const hash = await page.evaluate(() => window.location.hash);
const sidebarVisible = await page.isVisible('#sidebar');
const accountVisible = await page.isVisible('.account-home');
const cards = await page.locator('.account-home .ws-card').count();
const navAccountActive = await page.locator('a[data-tab="account"].active').count();
await page.screenshot({ path: 'site/.shots/94-account-home.png' });

// Click the card to open the workspace.
await page.click('.account-home .ws-card');
await page.waitForTimeout(2200);
const openedHash = await page.evaluate(() => window.location.hash);
const openedScope = await page.evaluate(() => localStorage.getItem('cvem-workspace'));
const mainVisible = await page.isVisible('.main-home');

// Back to account and create a second workspace.
await page.click('a[data-tab="account"]');
await page.waitForTimeout(1400);
await page.click('#account-ws-new');
await page.waitForTimeout(300);
await page.fill('#account-ws-name', `Home Second ${rand}`);
await page.click('#account-ws-go');
await page.waitForTimeout(2400);
const createdScope = await page.evaluate(() => localStorage.getItem('cvem-workspace'));
const createdHash = await page.evaluate(() => window.location.hash);

console.log(JSON.stringify({
  signup: signup.status,
  approve: approve?.status,
  hash,
  sidebarVisible,
  accountVisible,
  cards,
  navAccountActive,
  openedHash,
  openedScope,
  mainVisible,
  createdScope,
  createdHash,
  consoleErrors: errors,
  username,
}, null, 2));

await browser.close();
