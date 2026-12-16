import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';
import { randomBytes, scryptSync } from 'node:crypto';
import pg from 'pg';

const base = process.env.APP_BASE || 'http://127.0.0.1:4100';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

mkdirSync('public/.shots', { recursive: true });

const db = new pg.Client({
  host: '127.0.0.1',
  port: Number(envValue('DB_HOST_PORT') || 5840),
  user: envValue('DB_USER') || 'cvem',
  password: envValue('DB_PASS') || 'cvem',
  database: envValue('DB_NAME') || 'cvem',
});
await db.connect();

const username = `zz_wh_isc_${randomBytes(3).toString('hex')}`;
const password = randomBytes(12).toString('hex');
const salt = randomBytes(16).toString('hex');
const passwordHash = `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`;

const userId = (
  await db.query(
    `insert into public.users (username, password_hash, display_name, role, is_active, realm)
     values ($1, $2, 'Webhook ISC verify', 'admin', true, 'app') returning id`,
    [username, passwordHash],
  )
).rows[0].id;
await db.query(
  `insert into public.memberships (user_id, workspace_id, role, permissions, scope_all, is_active)
   values ($1, 11, 'manager', '[]'::jsonb, true, true)
   on conflict do nothing`,
  [userId],
).catch(async () => {
  // Workspace 11 may use a different membership shape; fall back to workspace 1.
  await db.query(
    `insert into public.memberships (user_id, workspace_id, role, permissions, scope_all, is_active)
     values ($1, 1, 'manager', '[]'::jsonb, true, true)`,
    [userId],
  );
});

let ok = false;
const errors = [];
try {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#login-user', { timeout: 15000 });
  await page.fill('#login-user', username);
  await page.fill('#login-pass', password);
  await page.click('#login-go');
  await page.waitForSelector('body:not(.login-mode)', { timeout: 20000 });
  await page.evaluate((workspaceId) => {
    try { localStorage.setItem('cvem-workspace', String(workspaceId)); } catch { /* ignore */ }
  }, 11);

  await page.goto(`${base}/#settings/integrations/webhooks/new`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.integ-isc-form', { timeout: 25000 });

  const need = [
    '.integ-isc-form',
    '#wnew-name',
    '#wnew-url',
    '#wnew-secret',
    '#wnew-submit',
    '.integ-isc-summary',
    '.integ-isc-groups, .wnew-groups',
  ];
  for (const sel of need) {
    await page.waitForSelector(sel, { timeout: 15000 });
  }

  await page.screenshot({ path: 'public/.shots/console-webhook-new-isc.png', fullPage: true }).catch(() => null);

  const info = await page.evaluate((selectors) => ({
    hash: window.location.hash,
    matches: Object.fromEntries(selectors.map((sel) => [sel, Boolean(document.querySelector(sel))])),
    nativeSelects: document.querySelectorAll('.integ-isc-form select').length,
    title: document.querySelector('.integ-isc-title')?.textContent?.trim() || '',
    secretDisabled: document.querySelector('#wnew-secret')?.disabled === true,
    hasPlatformExtForm: Boolean(document.querySelector('.ext-isc-form-page')),
  }), need);

  // Channel policy/catalog probes can 403 for a freshly seeded membership; the
  // form itself still paints. Only fail on pageerrors or missing ISC chrome.
  const blockingErrors = errors.filter((message) => !/status of 403/.test(message));
  ok = info.hash.includes('/webhooks/new')
    && !info.hasPlatformExtForm
    && info.nativeSelects === 0
    && info.secretDisabled
    && need.every((sel) => info.matches[sel])
    && blockingErrors.length === 0;

  console.log(JSON.stringify({ ok, info, consoleErrors: errors, blockingErrors }, null, 2));
  await browser.close();
} finally {
  await db.query('delete from public.memberships where user_id = $1', [userId]).catch(() => null);
  await db.query('delete from public.users where id = $1', [userId]).catch(() => null);
  await db.end().catch(() => null);
}

if (!ok) process.exit(1);
