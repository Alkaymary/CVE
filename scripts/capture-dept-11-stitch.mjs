import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const consoleBase = process.env.CVEM_SITE || 'http://127.0.0.1:4300';
const deptId = process.env.DEPT_ID || '11';
const outDir = join('.stitch', 'admin-redesign', `departments-${deptId}`);

// Exact `#/departments/:id` redirects to workspace manage overview.
const SECTIONS = [
  { key: 'overview', hash: `#/workspaces/${deptId}`, title: `/departments/${deptId}` },
  { key: 'assets', hash: `#/departments/${deptId}/assets`, title: `/departments/${deptId}/assets` },
  { key: 'members', hash: `#/departments/${deptId}/members`, title: `/departments/${deptId}/members` },
  { key: 'grants', hash: `#/departments/${deptId}/grants`, title: `/departments/${deptId}/grants` },
  { key: 'extensions', hash: `#/departments/${deptId}/extensions`, title: `/departments/${deptId}/extensions` },
  { key: 'settings', hash: `#/departments/${deptId}/settings`, title: `/departments/${deptId}/settings` },
  { key: 'activity', hash: `#/departments/${deptId}/activity`, title: `/departments/${deptId}/activity` },
  { key: 'reports', hash: `#/departments/${deptId}/reports`, title: `/departments/${deptId}/reports` },
];

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

mkdirSync(outDir, { recursive: true });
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

const results = [];
for (const section of SECTIONS) {
  await page.goto(`${consoleBase}/${section.hash}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.section-nav, .dept-hero, .dash-title, .card.empty', { timeout: 20000 });
  await page.waitForTimeout(1100);
  const notFound = await page.evaluate(() => {
    const text = (document.querySelector('#main')?.innerText || '').toLowerCase();
    return text.includes('not found') || text.includes('غير موجود');
  });
  const heading = await page.locator('.dept-title, .dash-title, h1').first().textContent().catch(() => null);
  const pngPath = join(outDir, `${section.key}.png`);
  const htmlPath = join(outDir, `${section.key}.html`);
  await page.screenshot({ path: pngPath, fullPage: true });
  const html = await page.evaluate(() => {
    const shell = document.documentElement.cloneNode(true);
    shell.querySelectorAll('script').forEach((node) => node.remove());
    return `<!DOCTYPE html>\n${shell.outerHTML}`;
  });
  writeFileSync(htmlPath, html, 'utf8');
  results.push({
    key: section.key,
    title: section.title,
    finalUrl: page.url(),
    pngPath,
    htmlPath,
    notFound,
    heading: heading ? heading.trim() : null,
  });
}

writeFileSync(join(outDir, 'manifest.json'), JSON.stringify({ deptId, results, errors }, null, 2));
await browser.close();
const ok = results.every((row) => !row.notFound);
console.log(JSON.stringify({ ok, outDir, count: results.length, results, errors }, null, 2));
process.exit(ok ? 0 : 1);
