import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const consoleBase = process.env.CVEM_SITE || 'http://127.0.0.1:4300';
const apiBase = process.env.CVEM_BASE || 'http://127.0.0.1:4100';
const deptId = process.env.DEPT_ID || '11';
const outDir = join('.stitch', 'admin-redesign', `departments-${deptId}-extensions`);

const TABS = ['policy', 'transports', 'webhook', 'email', 'telegram', 'ai', 'health'];

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

async function call(method, path, token) {
  const res = await fetch(apiBase + path, {
    method,
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
    },
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

mkdirSync(outDir, { recursive: true });

const loginRes = await fetch(`${apiBase}/api/console/auth/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    username: envValue('CONSOLE_ADMIN_USER'),
    password: envValue('CONSOLE_ADMIN_PASS'),
  }),
});
const loginBody = await loginRes.json().catch(() => null);
const token = loginBody?.accessToken;
if (!token) {
  console.error(JSON.stringify({ ok: false, stage: 'login', loginBody }, null, 2));
  process.exit(1);
}

const ext = await call('GET', `/api/workspaces/${deptId}/extensions`, token);
const telegramSubs = Array.isArray(ext.body?.channels?.telegram) ? ext.body.channels.telegram : [];
const emailSubs = Array.isArray(ext.body?.channels?.email) ? ext.body.channels.email : [];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

await page.goto(`${consoleBase}/`, { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForSelector('a[data-nav="departments"]', { timeout: 20000 });

async function saveShot(key, title) {
  await page.waitForTimeout(700);
  const pngPath = join(outDir, `${key}.png`);
  const htmlPath = join(outDir, `${key}.html`);
  await page.screenshot({ path: pngPath, fullPage: true });
  const html = await page.evaluate(() => {
    const shell = document.documentElement.cloneNode(true);
    shell.querySelectorAll('script').forEach((node) => node.remove());
    return `<!DOCTYPE html>\n${shell.outerHTML}`;
  });
  writeFileSync(htmlPath, html, 'utf8');
  return {
    key,
    title,
    finalUrl: page.url(),
    pngPath,
    htmlPath,
    activeTab: await page.locator('[role="tab"][aria-selected="true"]').first().textContent().catch(() => null),
  };
}

const results = [];

await page.goto(`${consoleBase}/#/departments/${deptId}/extensions`, { waitUntil: 'networkidle' });
await page.waitForSelector('#ext-tab-policy, .tabbar', { timeout: 20000 });

for (const tab of TABS) {
  const tabButton = page.locator(`#ext-tab-${tab}`);
  await tabButton.click();
  await page.waitForSelector(`#ext-panel-${tab}:not([hidden])`, { timeout: 10000 });
  results.push(await saveShot(tab, `/departments/${deptId}/extensions#${tab}`));
}

// Dedicated create/edit forms under extensions.
await page.goto(`${consoleBase}/#/departments/${deptId}/extensions/telegram/new`, { waitUntil: 'networkidle' });
await page.waitForSelector('#main', { timeout: 20000 });
await page.waitForTimeout(900);
results.push(await saveShot('telegram-new', `/departments/${deptId}/extensions/telegram/new`));

await page.goto(`${consoleBase}/#/departments/${deptId}/extensions/email/new`, { waitUntil: 'networkidle' });
await page.waitForSelector('#main', { timeout: 20000 });
await page.waitForTimeout(900);
results.push(await saveShot('email-new', `/departments/${deptId}/extensions/email/new`));

for (const sub of telegramSubs.slice(0, 2)) {
  await page.goto(`${consoleBase}/#/departments/${deptId}/extensions/telegram/${sub.id}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  results.push(await saveShot(`telegram-${sub.id}`, `/departments/${deptId}/extensions/telegram/${sub.id}`));
}

for (const sub of emailSubs.slice(0, 2)) {
  await page.goto(`${consoleBase}/#/departments/${deptId}/extensions/email/${sub.id}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  results.push(await saveShot(`email-${sub.id}`, `/departments/${deptId}/extensions/email/${sub.id}`));
}

writeFileSync(join(outDir, 'manifest.json'), JSON.stringify({
  deptId,
  telegramSubs: telegramSubs.map((row) => row.id),
  emailSubs: emailSubs.map((row) => row.id),
  results,
  errors: errors.filter((row) => !row.includes('Content Security Policy')),
}, null, 2));

await browser.close();
console.log(JSON.stringify({
  ok: true,
  outDir,
  count: results.length,
  results: results.map((row) => ({ key: row.key, title: row.title, activeTab: row.activeTab })),
}, null, 2));
