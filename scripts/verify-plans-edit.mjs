import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';

const apiBase = process.env.CVEM_BASE || 'http://127.0.0.1:4100';
const consoleBase = process.env.CVEM_SITE || 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

async function call(method, path, body, token) {
  const res = await fetch(apiBase + path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

const rand = Math.random().toString(36).slice(2, 7).replace(/[^a-z0-9]/g, 'x');
const code = `edit-${rand}`;

const login = await call('POST', '/api/console/auth/login', {
  username: envValue('CONSOLE_ADMIN_USER'),
  password: envValue('CONSOLE_ADMIN_PASS'),
});
const token = login.body?.accessToken;
if (!token) {
  console.error(JSON.stringify({ ok: false, stage: 'login', login }, null, 2));
  process.exit(1);
}

const created = await call('POST', '/api/billing/plans', {
  code,
  name: `Edit ${rand}`,
  priceMonthly: 42,
  custom: false,
  active: true,
}, token);

const patched = await call('PATCH', `/api/billing/plans/${encodeURIComponent(code)}`, {
  name: `Edited ${rand}`,
  priceMonthly: 77,
  custom: false,
  limits: { maxAssets: 321 },
}, token);

const toggled = await call('PATCH', `/api/billing/plans/${encodeURIComponent(code)}`, {
  active: false,
}, token);

const listed = await call('GET', '/api/billing/plans', undefined, token);
const row = (listed.body || []).find((plan) => plan.code === code);

mkdirSync('site/.shots', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

await page.goto(`${consoleBase}/`, { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForSelector('a[data-nav="plans"]', { timeout: 15000 });
await page.click('a[data-nav="plans"]');
await page.waitForSelector('#plans-table-body tr[data-plan]', { timeout: 15000 });

const kpiTotal = await page.locator('#kpi-plans-total').textContent();
const rowCount = await page.locator('#plans-table-body tr[data-plan]').count();

const uiCode = `ui-${rand}`;
await page.click('a[href="#/plans/new"]');
await page.waitForSelector('#plan-create-form', { timeout: 15000 });
await page.fill('#plan-code', uiCode);
await page.fill('#plan-name', `UI ${rand}`);
await page.fill('#plan-price', '55');
await page.fill('[data-limit="maxMembers"]', '12');
await page.click('#plan-create-submit');
await page.waitForURL(/#\/plans\/ui-.*\/edit/, { timeout: 15000 });
await page.waitForSelector('#plan-edit-form', { timeout: 15000 });

await page.fill('#plan-name', `UI Edited ${rand}`);
await page.fill('#plan-price', '88');
await page.fill('[data-limit="maxMembers"]', '15');
await page.click('#plan-edit-submit');
await page.waitForTimeout(1200);

const nameAfter = await page.locator('#plan-name').inputValue();
const priceAfter = await page.locator('#plan-price').inputValue();
const membersAfter = await page.locator('[data-limit="maxMembers"]').inputValue();

await page.screenshot({ path: 'site/.shots/64-plans-stitch-edit.png', fullPage: true });
await page.goto(`${consoleBase}/#/plans`, { waitUntil: 'networkidle' });
await page.waitForSelector('#plans-table-body tr[data-plan]', { timeout: 15000 });
await page.screenshot({ path: 'site/.shots/65-plans-stitch-list.png', fullPage: true });
await browser.close();

const result = {
  ok:
    (created.status === 201 || created.status === 200)
    && patched.status === 200
    && toggled.status === 200
    && row?.name === `Edited ${rand}`
    && row?.priceMonthly === 77
    && row?.limits?.maxAssets === 321
    && row?.active === false
    && nameAfter === `UI Edited ${rand}`
    && priceAfter === '88'
    && membersAfter === '15'
    && rowCount >= 3
    && Number(kpiTotal) >= 3
    && errors.length === 0,
  api: {
    createStatus: created.status,
    patchStatus: patched.status,
    toggleStatus: toggled.status,
    row: row ? {
      code: row.code,
      name: row.name,
      priceMonthly: row.priceMonthly,
      maxAssets: row.limits?.maxAssets,
      active: row.active,
    } : null,
  },
  ui: { kpiTotal, rowCount, nameAfter, priceAfter, membersAfter, uiCode, consoleErrors: errors },
};

console.log(JSON.stringify(result, null, 2));
process.exit(result.ok ? 0 : 1);
