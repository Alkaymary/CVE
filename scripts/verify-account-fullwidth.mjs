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
const username = `full_${rand}`;
const password = 'Full-check-1';

const signup = await call('POST', '/api/signup', {
  firstName: 'Full', lastName: 'Width', birthDate: '1990-01-01', nationality: 'IQ',
  addressLine: 'Baghdad', phone: '+964 700 000 0000', email: `full_${rand}@example.test`,
  username, password, workspaceName: `Full Co ${rand}`, businessAddress: 'Baghdad',
  businessWebsite: 'https://full.example', businessPhone: '+964 700 111 1111', planCode: 'free',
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
const sidebarHidden = await page.evaluate(() => {
  const s = document.querySelector('.sidebar');
  return !s || getComputedStyle(s).display === 'none';
});
const mainFullWidth = await page.evaluate(() => {
  const m = document.querySelector('.main');
  return m ? getComputedStyle(m).width : null;
});
const cards = await page.locator('.account-home .ws-card').count();
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
await page.screenshot({ path: 'site/.shots/95-account-home-fullwidth.png' });

// Opening a workspace must bring the sidebar back.
await page.click('.account-home .ws-card');
await page.waitForTimeout(2200);
const afterOpenHash = await page.evaluate(() => window.location.hash);
const sidebarBack = await page.evaluate(() => {
  const s = document.querySelector('.sidebar');
  return !!s && getComputedStyle(s).display !== 'none';
});

console.log(JSON.stringify({
  signup: signup.status,
  approve: approve?.status,
  hash,
  sidebarHidden,
  mainFullWidth,
  cards,
  overflow,
  afterOpenHash,
  sidebarBack,
  consoleErrors: errors,
  username,
}, null, 2));

await browser.close();
