import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const consoleBase = 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const rand = Math.random().toString(36).slice(2, 6);
const code = `growth-${rand}`;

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
await page.waitForTimeout(1600);
const beforeCards = await page.locator('.plan-card').count();

await page.fill('#plan-code', code);
await page.fill('#plan-name', 'Growth ' + rand);
await page.fill('#plan-price', '99');
await page.click('#plan-create');
await page.waitForTimeout(2200);

const afterCards = await page.locator('.plan-card').count();
const newCard = page.locator(`.plan-card[data-plan="${code}"]`);
const created = (await newCard.count()) > 0;
const limitInputs = created ? await newCard.locator('[data-limit]').count() : 0;

// Give the new plan a limit through the same page, proving edit works on a custom plan.
if (created) {
  await newCard.locator('[data-limit="maxAssets"]').fill('750');
  await newCard.locator('[data-save-plan]').click();
  await page.waitForTimeout(1600);
}

await page.screenshot({ path: 'site/.shots/62-plans-new.png' });

console.log(JSON.stringify({
  beforeCards,
  afterCards,
  created,
  limitInputs,
  consoleErrors: errors,
  code,
}, null, 2));

await browser.close();
