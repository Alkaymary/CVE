import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const base = process.env.SITE_BASE || 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const tabs = ['policy', 'transports', 'webhook', 'email', 'telegram', 'ai', 'health'];
const tabNeed = {
  policy: ['.ext-isc-panel[data-ext-panel="policy"]', '#ext-policy-save'],
  transports: ['#ext-smtp-save', '#ext-bot-create', '#ext-server-create'],
  webhook: ['[data-ext-panel="webhook"]', 'a[href*="/extensions/webhook/new"]'],
  email: ['[data-ext-panel="email-subs"]'],
  telegram: ['[data-ext-panel="telegram-subs"]'],
  ai: ['#ext-ai-save', '#ext-ai-enabled'],
  health: ['[data-ext-panel="health"]', '.ext-isc-health-grid'],
};

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('response', (response) => {
  if (response.status() === 404 && !response.url().includes('/favicon')) {
    errors.push(`http 404: ${response.url()}`);
  }
});

await page.goto(`${base}/`, { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForSelector('#main .dash-title, #main .dd-isc, #main .dept-isc', { timeout: 15000 });

const results = [];
const beforeExt = errors.length;
await page.goto(`${base}/#/departments/11/extensions`, { waitUntil: 'networkidle' });
await page.waitForSelector('.dd-isc-extensions', { timeout: 20000 });
await page.waitForSelector('.ext-isc-tabs', { timeout: 10000 });

for (const tab of tabs) {
  const before = errors.length;
  await page.click(`#ext-tab-${tab}`);
  await page.waitForSelector(`#ext-panel-${tab}:not([hidden])`, { timeout: 10000 });
  for (const sel of tabNeed[tab]) {
    await page.waitForSelector(`#ext-panel-${tab} ${sel}, ${sel}`, { timeout: 10000 });
  }
  await page.waitForTimeout(200);
  const shot = `site/.shots/dd-isc-ext-${tab}.png`;
  await page.screenshot({ path: shot, fullPage: true }).catch(() => null);
  const info = await page.evaluate((key) => {
    const panel = document.querySelector(`#ext-panel-${key}`);
    const tabBtn = document.querySelector(`#ext-tab-${key}`);
    return {
      tab: key,
      hash: window.location.hash,
      hasDdIsc: Boolean(document.querySelector('.dd-isc')),
      hasExtensions: Boolean(document.querySelector('.dd-isc-extensions')),
      hasTabs: Boolean(document.querySelector('.ext-isc-tabs')),
      panelVisible: Boolean(panel && !panel.hidden),
      tabOn: tabBtn?.classList.contains('is-on') || tabBtn?.getAttribute('aria-selected') === 'true',
      nativeSelects: document.querySelectorAll('.dd-isc select, .dd-isc-extensions select').length,
    };
  }, tab);
  results.push({
    ...info,
    routeErrors: errors.slice(before),
    ok: info.hasDdIsc
      && info.hasExtensions
      && info.hasTabs
      && info.panelVisible
      && info.tabOn
      && info.nativeSelects === 0
      && errors.slice(before).length === 0,
  });
}

const formRoutes = [
  {
    hash: '#/departments/11/extensions/telegram/new',
    need: ['.ext-isc-form-page', '#tg-name', '#tg-save', '.ext-isc-summary'],
    shot: 'telegram-new',
  },
  {
    hash: '#/departments/11/extensions/email/new',
    need: ['.ext-isc-form-page', '#email-name', '#email-save', '.ext-isc-summary'],
    shot: 'email-new',
  },
  {
    hash: '#/departments/11/extensions/webhook/new',
    need: ['.ext-isc-form-page', '#wh-name', '#wh-url', '#wh-save', '.ext-isc-summary', '#wh-events .ext-event-group', '#wh-events .ext-event-card', '#wh-events .ext-event-card small'],
    shot: 'webhook-new',
  },
];

for (const route of formRoutes) {
  const before = errors.length;
  await page.goto(`${base}/${route.hash}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.dd-isc', { timeout: 15000 });
  for (const sel of route.need) {
    await page.waitForSelector(sel, { timeout: 15000 });
  }
  await page.waitForTimeout(250);
  const shot = `site/.shots/dd-isc-ext-${route.shot}.png`;
  await page.screenshot({ path: shot, fullPage: true }).catch(() => null);
  const info = await page.evaluate((selectors) => ({
    hash: window.location.hash,
    hasDdIsc: Boolean(document.querySelector('.dd-isc')),
    hasForm: Boolean(document.querySelector('.ext-isc-form-page')),
    matches: Object.fromEntries(selectors.map((sel) => [sel, Boolean(document.querySelector(sel))])),
    nativeSelects: document.querySelectorAll('.dd-isc select, .ext-isc-form-page select').length,
  }), route.need);
  results.push({
    ...info,
    routeErrors: errors.slice(before),
    ok: info.hasDdIsc
      && info.hasForm
      && info.nativeSelects === 0
      && info.hash === route.hash
      && route.need.every((sel) => info.matches[sel])
      && errors.slice(before).length === 0,
  });
}

console.log(JSON.stringify({
  results,
  consoleErrors: errors,
  extensionErrors: errors.slice(beforeExt),
}, null, 2));
const ok = results.every((row) => row.ok) && errors.length === 0;
await browser.close();
if (!ok) process.exit(1);
