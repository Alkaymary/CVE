import { chromium } from 'playwright-core';

const appBase = 'http://127.0.0.1:4100';
const rand = Math.random().toString(36).slice(2, 7);
const username = `wiz_${rand}`;
const email = `wiz_${rand}@example.test`;

const plansResponse = await fetch(appBase + '/api/signup/plans');
const plans = await plansResponse.json();

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 950 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));

await page.goto(appBase + '/#signup', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);

const pane0Visible = await page.isVisible('[data-pane="0"]');
await page.fill('#su-first', 'Aisha');
await page.fill('#su-last', 'Kareem');
await page.fill('#su-birth', '1992-05-14');
await page.fill('#su-nationality', 'Iraq');
await page.fill('#su-address', 'Baghdad, Karrada');
await page.fill('#su-phone', '+964 700 123 4567');
await page.fill('#su-email', email);
await page.click('#su-next');
await page.waitForTimeout(400);
const pane1Visible = await page.isVisible('[data-pane="1"]');

await page.fill('#su-username', username);
await page.fill('#su-password', 'Wizard-pass-1');
await page.click('#su-next');
await page.waitForTimeout(400);
const pane2Visible = await page.isVisible('[data-pane="2"]');

await page.fill('#su-business', `Wizard Co ${rand}`);
await page.fill('#su-business-address', 'Erbil, Ring Road');
await page.fill('#su-business-website', 'https://wizard.example');
await page.fill('#su-business-phone', '+964 751 000 0000');
const planChoices = await page.locator('.plan-choice').count();
const proChoice = page.locator('input[name="su-plan"][value="pro"]');
if (await proChoice.count()) await proChoice.check();

await page.click('#signup-go');
await page.waitForTimeout(1800);
const statusText = ((await page.textContent('#view')) || '').replace(/\s+/g, ' ').trim();

console.log(JSON.stringify({
  publicPlansStatus: plansResponse.status,
  planCount: Array.isArray(plans) ? plans.length : null,
  pane0Visible,
  pane1Visible,
  pane2Visible,
  planChoices,
  statusText: statusText.slice(0, 180),
  consoleErrors: errors,
  username,
  email,
}, null, 2));

await browser.close();
