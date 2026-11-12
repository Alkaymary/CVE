import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const consoleBase = 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));

await page.goto(consoleBase + '/', { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForTimeout(1800);
await page.click('a[data-nav="plans"]');
await page.waitForTimeout(2000);

const tableVisible = await page.isVisible('#workspace-plans table');
const rows = await page.locator('#workspace-plans tbody tr').count();

// First workspace row: its current plan cell and the switch buttons.
const firstRow = page.locator('#workspace-plans tbody tr').first();
const beforePlan = ((await firstRow.locator('td').nth(1).textContent()) || '').trim();
const workspaceId = await firstRow.locator('[data-ws]').first().getAttribute('data-ws');
const proButton = firstRow.locator('[data-plan="pro"]');
let switched = false;
if (await proButton.count()) {
  await proButton.click();
  await page.waitForTimeout(2200);
  switched = true;
}
const afterPlan = ((await firstRow.locator('td').nth(1).textContent()) || '').trim();

await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.click('a[data-nav="plans"]');
await page.waitForTimeout(2000);
const persisted = ((await page.locator('#workspace-plans tbody tr').first().locator('td').nth(1).textContent()) || '').trim();

await page.screenshot({ path: 'site/.shots/80-plans-workspaces.png' });

console.log(JSON.stringify({
  tableVisible,
  rows,
  workspaceId,
  beforePlan,
  switched,
  afterPlan,
  persisted,
  consoleErrors: errors,
}, null, 2));

await browser.close();
