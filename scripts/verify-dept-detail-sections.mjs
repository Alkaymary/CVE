import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const base = process.env.SITE_BASE || 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const routes = [
  {
    hash: '#/departments/11/assets',
    need: ['.dd-isc', '.dd-isc-assets', '.dd-isc-assets-table, .dd-isc-tree, .dd-isc-empty'],
  },
  {
    hash: '#/departments/11/members',
    need: ['.dd-isc', '.dd-isc-members', '.dd-isc-members-table, .dd-isc-empty'],
  },
  {
    hash: '#/departments/11/grants',
    need: ['.dd-isc', '.dd-isc-grants', '.dd-isc-grants-table, .dd-isc-empty-state, .dd-isc-empty'],
  },
];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

await page.goto(`${base}/`, { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForSelector('#main .dash-title, #main .dd-isc, #main .dept-isc', { timeout: 15000 });

const results = [];
for (const route of routes) {
  const before = errors.length;
  await page.goto(`${base}/${route.hash}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.dd-isc', { timeout: 15000 });
  await page.waitForSelector(route.need.slice(1).join(', '), { timeout: 20000 });
  const shot = `site/.shots/dd-isc-${route.hash.split('/').pop()}.png`;
  await page.screenshot({ path: shot, fullPage: true }).catch(() => null);
  const info = await page.evaluate((selectors) => {
    const nativeSelects = document.querySelectorAll('.dd-isc select').length;
    return {
      hash: window.location.hash,
      hasDdIsc: Boolean(document.querySelector('.dd-isc')),
      matches: Object.fromEntries(selectors.map((sel) => [sel, Boolean(document.querySelector(sel))])),
      nativeSelects,
      title: (document.querySelector('.dd-isc-title')?.textContent || '').trim(),
    };
  }, route.need);
  results.push({
    ...info,
    routeErrors: errors.slice(before),
    ok: info.hasDdIsc
      && info.nativeSelects === 0
      && info.hash === route.hash
      && route.need.every((sel) => info.matches[sel]),
  });
}

console.log(JSON.stringify({ results, consoleErrors: errors }, null, 2));
const ok = results.every((row) => row.ok) && errors.length === 0;
await browser.close();
if (!ok) process.exit(1);
