import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const base = process.env.SITE_BASE || 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const routes = [
  {
    hash: '#/departments/11/activity',
    need: ['.dd-isc', '.dd-isc-activity', '.dd-isc-activity-table, .dd-isc-empty'],
  },
  {
    hash: '#/departments/11/activity/incident',
    need: ['.dd-isc', '.dd-isc-incident', '.dd-isc-incident-hero'],
  },
  {
    hash: '#/departments/11/reports',
    need: ['.dd-isc', '.dd-isc-reports', '.dd-isc-report-grid'],
  },
  {
    hash: '#/departments/11/settings',
    need: ['.dd-isc', '.dd-isc-settings', '#dept-name', '[data-detail-action="delete"]'],
  },
];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
const ignored404 = [];
page.on('console', (message) => {
  if (message.type() !== 'error') return;
  const text = message.text();
  // Chromium often omits the URL for resource 404s; ignore when we already recorded an expected /audit/events/:id miss.
  if (/status of 404/i.test(text) && ignored404.length) return;
  if (/\/api\/audit\/events\/\d+/i.test(text) && /404/.test(text)) return;
  errors.push(text);
});
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('response', (response) => {
  if (response.status() !== 404) return;
  const url = response.url();
  if (/\/api\/audit\/events\/\d+/i.test(url) || url.includes('/favicon')) {
    ignored404.push(url);
    return;
  }
  errors.push(`http 404: ${url}`);
});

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
  for (const sel of route.need.slice(1)) {
    await page.waitForSelector(sel, { timeout: 20000 });
  }
  // Allow async incident enrichment / activity paint to settle.
  await page.waitForTimeout(400);
  const shot = `site/.shots/dd-isc-${route.hash.split('/').filter(Boolean).slice(-2).join('-')}.png`;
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
