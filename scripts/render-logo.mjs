import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const svg = readFileSync('public/logo-shield.svg', 'utf8');

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
await page.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);

const shield = page.locator('svg');
await shield.screenshot({ path: 'public/logo.png', omitBackground: true });
await shield.screenshot({ path: 'public/logo-mark.png', omitBackground: true });

console.log('rendered public/logo.png and public/logo-mark.png');
await browser.close();
