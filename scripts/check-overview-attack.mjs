import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((line) => /^[A-Za-z0-9_]+=/.test(line))
    .map((line) => {
      const index = line.indexOf('=');
      return [line.slice(0, index), line.slice(index + 1)];
    }),
);

const base = 'http://127.0.0.1:4300';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));

async function signIn() {
  await page.goto(base + '/#/overview', { waitUntil: 'networkidle' });
  if (await page.isVisible('#login-view') && await page.isVisible('#username')) {
    await page.fill('#username', env.CONSOLE_ADMIN_USER);
    await page.fill('#password', env.CONSOLE_ADMIN_PASS);
    await page.click('#login-submit');
    await page.waitForSelector('#app-view', { timeout: 8000 });
  }
  await page.waitForSelector('.ov-field', { timeout: 8000 });
}

await signIn();
await page.waitForTimeout(700);
const live = await page.evaluate(() => {
  const packet = document.querySelector('.ov-field .packet');
  const ring = document.querySelector('.ov-field .ov-ring');
  const sweep = document.querySelector('.ov-field .ov-sweep');
  const style = packet ? getComputedStyle(packet) : null;
  const doc = document.documentElement;
  return {
    packets: document.querySelectorAll('.ov-field .packet').length,
    hits: document.querySelectorAll('.ov-field .hit').length,
    rings: document.querySelectorAll('.ov-field .ov-ring').length,
    title: document.querySelector('#ov-threat-title')?.textContent || '',
    packetName: style ? style.animationName : '',
    packetState: style ? style.animationPlayState : '',
    ringName: ring ? getComputedStyle(ring).animationName : '',
    sweepName: sweep ? getComputedStyle(sweep).animationName : '',
    inlineStyles: document.querySelector('.ov-threat')?.innerHTML.includes('style=') || false,
    overflow: doc.scrollWidth - doc.clientWidth,
  };
});
const dash = await page.evaluate(() => {
  const el = document.querySelector('.ov-field .packet');
  return el ? getComputedStyle(el).strokeDashoffset : '';
});
await page.waitForTimeout(600);
const dashLater = await page.evaluate(() => {
  const el = document.querySelector('.ov-field .packet');
  return el ? getComputedStyle(el).strokeDashoffset : '';
});
await page.screenshot({ path: 'site/.shots/42-overview-attack.png' });

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(300);
const narrow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
await page.screenshot({ path: 'site/.shots/43-overview-attack-narrow.png' });

await page.emulateMedia({ reducedMotion: 'reduce' });
await page.reload({ waitUntil: 'networkidle' });
await page.waitForSelector('.ov-field', { timeout: 8000 });
const reduced = await page.evaluate(() => {
  const packet = document.querySelector('.ov-field .packet');
  const ring = document.querySelector('.ov-field .ov-ring');
  return {
    packetName: packet ? getComputedStyle(packet).animationName : '',
    ringName: ring ? getComputedStyle(ring).animationName : '',
    stillThere: !!document.querySelector('.ov-field .track'),
  };
});

console.log(JSON.stringify({ live, moved: dash !== dashLater, dash, dashLater, narrow, reduced, errors }, null, 2));
await browser.close();
