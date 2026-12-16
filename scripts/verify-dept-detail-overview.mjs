import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const base = process.env.SITE_BASE || 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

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

await page.goto(`${base}/#/departments/11`, { waitUntil: 'networkidle' });
await page.waitForSelector('.dd-isc', { timeout: 15000 });
await page.waitForSelector('.dd-isc-kpis .dd-isc-kpi', { timeout: 15000 });

const result = await page.evaluate(() => {
  const root = document.querySelector('.dd-isc');
  const kpis = [...document.querySelectorAll('.dd-isc-kpis .dd-isc-kpi')].map((node) => ({
    label: (node.querySelector('.dd-isc-kpi-label')?.textContent || '').trim(),
    value: (node.querySelector('.dd-isc-kpi-value')?.textContent || '').trim(),
  }));
  const tabs = [...document.querySelectorAll('.dd-isc-nav .dd-isc-tab')].map((node) => ({
    label: (node.textContent || '').replace(/\s+/g, ' ').trim(),
    current: node.getAttribute('aria-current') === 'page',
    href: node.getAttribute('href') || '',
  }));
  const nativeSelects = document.querySelectorAll('.dd-isc select').length;
  const title = (document.querySelector('.dd-isc-title')?.textContent || '').trim();
  const hash = window.location.hash;
  return {
    hasDdIsc: Boolean(root),
    kpiCount: kpis.length,
    kpis,
    tabCount: tabs.length,
    overviewCurrent: tabs.some((tab) => tab.current && /overview/i.test(tab.label)),
    nativeSelects,
    title,
    hash,
  };
});

await page.screenshot({ path: 'site/.shots/dd-isc-overview.png', fullPage: true }).catch(() => null);

console.log(JSON.stringify({ result, consoleErrors: errors }, null, 2));

const ok = result.hasDdIsc
  && result.kpiCount === 4
  && result.tabCount === 8
  && result.overviewCurrent
  && result.nativeSelects === 0
  && result.hash === '#/departments/11';

await browser.close();
if (!ok) process.exit(1);
