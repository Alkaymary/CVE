import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const appBase = 'http://127.0.0.1:4100';
const consoleBase = 'http://127.0.0.1:4300';
const out = 'site/.shots';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 950 } });

// Signup wizard: personal step and business/plan step.
await page.goto(appBase + '/#signup', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/70-signup-step1.png` });
await page.fill('#su-first', 'Aisha');
await page.fill('#su-last', 'Kareem');
await page.fill('#su-birth', '1992-05-14');
await page.fill('#su-nationality', 'Iraq');
await page.fill('#su-address', 'Baghdad, Karrada');
await page.fill('#su-phone', '+964 700 123 4567');
await page.fill('#su-email', `shot_${Date.now()}@example.test`);
await page.click('#su-next');
await page.waitForTimeout(400);
await page.fill('#su-username', `shot_${Date.now()}`);
await page.fill('#su-password', 'Wizard-pass-1');
await page.click('#su-next');
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/71-signup-step3.png` });
const wizardOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

// Console: the pending list shows the profile and the plan.
const consolePage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await consolePage.goto(consoleBase + '/', { waitUntil: 'networkidle' });
await consolePage.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await consolePage.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await consolePage.click('#login-submit');
await consolePage.waitForTimeout(1600);
await consolePage.click('a[data-nav="signups"]');
await consolePage.waitForTimeout(1600);
const tableText = ((await consolePage.textContent('#signups-body')) || '').replace(/\s+/g, ' ').trim();
await consolePage.screenshot({ path: `${out}/72-signups-console.png` });

console.log(JSON.stringify({
  wizardOverflow,
  tableHasProfile: tableText.includes('Aisha') && tableText.includes('Kareem'),
  tableHasPlan: /\bpro\b/.test(tableText),
  tableExcerpt: tableText.slice(0, 180),
}, null, 2));

await browser.close();
