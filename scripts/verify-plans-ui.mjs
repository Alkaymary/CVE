import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const consoleBase = 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));

await page.goto(consoleBase + '/', { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForTimeout(1800);

await page.click('a[data-nav="plans"]');
await page.waitForTimeout(1800);

const cardCount = await page.locator('.plan-card').count();
const limitKeys = await page.$$eval('.plan-card [data-limit]', (inputs) => inputs.map((input) => input.dataset.limit));
const freeAssets = page.locator('.plan-card[data-plan="free"] [data-limit="maxAssets"]');
const before = await freeAssets.inputValue();

await freeAssets.fill('250');
await page.click('.plan-card[data-plan="free"] [data-save-plan]');
await page.waitForTimeout(1600);

await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.click('a[data-nav="plans"]');
await page.waitForTimeout(1600);
const after = await page.locator('.plan-card[data-plan="free"] [data-limit="maxAssets"]').inputValue();

// Restore the catalog default through the UI's own API.
await page.fill('.plan-card[data-plan="free"] [data-limit="maxAssets"]', '100');
await page.click('.plan-card[data-plan="free"] [data-save-plan]');
await page.waitForTimeout(1500);

console.log(JSON.stringify({
  cardCount,
  limitCount: limitKeys.length,
  limitKeys,
  before,
  after,
  consoleErrors: errors,
}, null, 2));

await browser.close();
