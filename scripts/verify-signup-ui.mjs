import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:4100';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));

await page.goto(base + '/#login', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
const loginLink = await page.getAttribute('a[href="#signup"]', 'href').catch(() => null);
const linkText = (await page.textContent('a[href="#signup"]').catch(() => '')) || '';

await page.goto(base + '/#signup', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
const formPresent = Boolean(await page.$('#signup-form'));
const fields = await page.evaluate(() =>
  ['#signup-name', '#signup-email', '#signup-user', '#signup-pass', '#signup-workspace'].map((s) => Boolean(document.querySelector(s))),
);

const rand = Math.random().toString(36).slice(2, 8);
const username = 'ui_' + rand;
const email = `ui_${rand}@example.test`;
await page.fill('#signup-name', 'UI Test');
await page.fill('#signup-email', email);
await page.fill('#signup-user', username);
await page.fill('#signup-pass', 'Ui-test-pass-1');
await page.fill('#signup-workspace', 'UI Dept ' + rand);
await page.click('#signup-go');
await page.waitForTimeout(1600);
const statusText = ((await page.textContent('#signup-step').catch(() => '')) || '').replace(/\s+/g, ' ').trim();

await page.goto(base + '/#signup/verify?token=' + 'b'.repeat(64), { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
const verifyText = ((await page.textContent('#signup-verify-status').catch(() => '')) || '').replace(/\s+/g, ' ').trim();

console.log(JSON.stringify({
  loginLink,
  linkText: linkText.trim(),
  formPresent,
  fields,
  statusText: statusText.slice(0, 140),
  verifyText: verifyText.slice(0, 140),
  consoleErrors: errors,
  username,
}, null, 2));

await browser.close();
