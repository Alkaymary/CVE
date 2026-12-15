import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';

const consoleBase = process.env.CVEM_SITE || 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

mkdirSync('site/.shots', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

await page.goto(`${consoleBase}/`, { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForSelector('a[data-nav="plans"]', { timeout: 15000 });
await page.goto(`${consoleBase}/#/plans/new`, { waitUntil: 'networkidle' });
await page.waitForSelector('#plan-create-form', { timeout: 15000 });

const metrics = await page.evaluate(() => {
  const main = document.querySelector('.main');
  const form = document.querySelector('.plans-isc--form');
  const grid = document.querySelector('.plans-isc-form-grid');
  const input = document.querySelector('.plans-isc-form-field input');
  const limits = document.querySelector('.plans-isc-form-grid--limits');
  const box = (el) => (el ? el.getBoundingClientRect().toJSON() : null);
  return {
    main: box(main),
    form: box(form),
    grid: box(grid),
    input: box(input),
    limits: box(limits),
    mainMaxWidth: main ? getComputedStyle(main).maxWidth : null,
    formMaxWidth: form ? getComputedStyle(form).maxWidth : null,
    inputMaxWidth: input ? getComputedStyle(input).maxWidth : null,
    inputWidth: input ? getComputedStyle(input).width : null,
    limitsCols: limits ? getComputedStyle(limits).gridTemplateColumns : null,
  };
});

await page.screenshot({ path: 'site/.shots/plans-new-fullwidth.png', fullPage: true });
await browser.close();

const formWidth = metrics.form?.width || 0;
const mainWidth = metrics.main?.width || 0;
const fillRatio = mainWidth ? formWidth / mainWidth : 0;
const ok =
  metrics.mainMaxWidth === 'none' &&
  metrics.formMaxWidth === 'none' &&
  metrics.inputMaxWidth === 'none' &&
  fillRatio >= 0.95 &&
  (metrics.limitsCols || '').split(' ').length >= 3;

console.log(JSON.stringify({ ok, fillRatio, metrics }, null, 2));
process.exit(ok ? 0 : 1);
