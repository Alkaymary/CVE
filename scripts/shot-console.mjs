import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((line) => /^[A-Za-z0-9_]+=/.test(line))
    .map((line) => {
      const index = line.indexOf('=');
      return [line.slice(0, index), line.slice(index + 1)];
    }),
);

const out = 'site/.shots';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const base = process.env.CONSOLE_URL ?? 'http://127.0.0.1:4300';
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}/01-login-dark.png` });

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/01b-login-mobile.png` });
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(300);

await page.fill('#username', env.CONSOLE_ADMIN_USER);
await page.fill('#password', env.CONSOLE_ADMIN_PASS);
await page.click('#login-submit');
await page.waitForTimeout(2500);
await page.screenshot({ path: `${out}/02-overview-dark.png` });

const routes = [
  ['03-departments', '#/departments'],
  ['04-users', '#/users'],
  ['05-accounts', '#/accounts'],
  ['06-audit', '#/audit'],
  ['07-new', '#/departments/new'],
];

for (const [name, hash] of routes) {
  await page.evaluate((h) => { window.location.hash = h; }, hash);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${name}-dark.png` });
}

// Light theme pass on the two lead screens.
await page.evaluate(() => {
  document.documentElement.dataset.theme = 'light';
});
await page.waitForTimeout(400);
await page.evaluate(() => { window.location.hash = '#/overview'; });
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/08-overview-light.png` });
await page.evaluate(() => { window.location.hash = '#/departments'; });
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/09-departments-light.png` });

// Dark theme pass on the same two screens.
await page.evaluate(() => {
  document.documentElement.dataset.theme = 'dark';
});
await page.evaluate(() => { window.location.hash = '#/overview'; });
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/10-overview-night.png` });
await page.evaluate(() => { window.location.hash = '#/departments'; });
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/11-departments-night.png` });

// Mobile pass: the base layout must fit a 390px phone with no horizontal overflow.
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
await page.evaluate(() => { window.location.hash = '#/overview'; });
await page.waitForTimeout(900);
console.log('overview overflow at 390px:', await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
await page.screenshot({ path: `${out}/12-overview-mobile.png` });
await page.evaluate(() => { window.location.hash = '#/departments'; });
await page.waitForTimeout(900);
console.log('departments overflow at 390px:', await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
await page.screenshot({ path: `${out}/13-departments-mobile.png` });

await browser.close();
console.log('shots written to', out);
