import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const consoleBase = 'http://127.0.0.1:4300';
const out = 'site/.shots';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto(consoleBase + '/', { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForTimeout(1800);

await page.click('a[data-nav="plans"]');
await page.waitForTimeout(1800);
await page.screenshot({ path: `${out}/60-plans.png` });

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(700);
console.log('plans overflow at 390px:', await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
await page.screenshot({ path: `${out}/61-plans-mobile.png` });

await browser.close();
