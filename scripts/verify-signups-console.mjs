import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const consoleBase = 'http://127.0.0.1:4300';
const appBase = 'http://127.0.0.1:4100';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const rand = Math.random().toString(36).slice(2, 8);
const username = `console_${rand}`;
const email = `console_${rand}@example.test`;
const workspaceName = `Console Dept ${rand}`;

const signup = await fetch(`${appBase}/api/signup`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email, username, password: 'Console-test-1', workspaceName }),
});

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));

await page.goto(consoleBase + '/', { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForTimeout(1800);

// Click the action inside THIS signup's row, never "the first button".
await page.click('a[data-nav="signups"]');
await page.waitForTimeout(1600);
const row = page.locator(`tr:has-text("${username}")`);
const rowVisible = (await row.count()) > 0;

const approveButton = row.locator('[data-signup-approve]');
await approveButton.click();
await page.waitForTimeout(2600);

const afterApprove = ((await page.textContent('#signups-body').catch(() => '')) || '').replace(/\s+/g, ' ').trim();
const goneAfterApprove = !afterApprove.includes(username);

console.log(JSON.stringify({
  signupStatus: signup.status,
  username,
  workspaceName,
  rowVisible,
  goneAfterApprove,
  afterApprove: afterApprove.slice(0, 140),
  consoleErrors: errors,
}, null, 2));

await browser.close();
