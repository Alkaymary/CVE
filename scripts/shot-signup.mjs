import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:4100';
const out = 'site/.shots';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

await page.goto(base + '/#signup', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.screenshot({ path: `${out}/50-signup.png` });

await page.goto(base + '/#login', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}/51-login-with-signup-link.png` });

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + '/#signup', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
console.log('signup overflow at 390px:', await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
await page.screenshot({ path: `${out}/52-signup-mobile.png` });

await browser.close();
