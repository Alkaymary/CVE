import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';

const base = process.env.SITE_BASE || 'http://127.0.0.1:4300';

function envValue(key) {
  const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((row) => row.startsWith(`${key}=`));
  return line ? line.slice(key.length + 1).trim() : '';
}

mkdirSync('site/.shots', { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

await page.goto(`${base}/`, { waitUntil: 'networkidle' });
await page.fill('#username', envValue('CONSOLE_ADMIN_USER'));
await page.fill('#password', envValue('CONSOLE_ADMIN_PASS'));
await page.click('#login-submit');
await page.waitForSelector('#app-view:not([hidden])', { timeout: 20000 });
await page.goto(`${base}/#/overview`, { waitUntil: 'networkidle' });
await page.waitForSelector('.sidebar .side-link.is-active', { timeout: 15000 });
await page.waitForTimeout(300);
await page.screenshot({ path: 'site/.shots/appshell-overview.png', fullPage: false });

const info = await page.evaluate(() => {
  const sidebar = document.querySelector('.sidebar');
  const active = document.querySelector('.side-link.is-active');
  const crumbs = document.querySelector('.crumbs');
  const crumbCurrent = document.querySelector('#crumb-current');
  const acct = document.querySelector('.acct-trigger');
  const mark = document.querySelector('.sidebar-head .mark');
  const cs = (el) => (el ? getComputedStyle(el) : null);
  return {
    hash: location.hash,
    sideWidth: Math.round(sidebar?.getBoundingClientRect().width || 0),
    sideDisplay: cs(sidebar)?.display,
    hasMarkTile: mark?.classList.contains('mark-tile') === true,
    hasTopbarStart: Boolean(document.querySelector('.topbar-start')),
    hasGroups: document.querySelectorAll('.side-group-label').length >= 4,
    hasCta: Boolean(document.querySelector('.side-cta-btn')),
    hasSearch: Boolean(document.querySelector('.shell-search')),
    hasHealth: Boolean(document.querySelector('.side-health')),
    topbarBrandDisplay: cs(document.querySelector('.topbar-brand'))?.display,
    crumbsDisplay: cs(crumbs)?.display,
    crumbsText: crumbCurrent?.textContent?.trim() || crumbs?.textContent?.trim() || '',
    crumbsTransform: cs(crumbs)?.textTransform,
    crumbHome: Boolean(document.querySelector('.crumbs .crumb-home')),
    crumbCurrentId: Boolean(document.querySelector('#crumb-current')),
    activeColor: cs(active)?.color,
    activeBg: cs(active)?.backgroundColor,
    acctRadius: cs(acct)?.borderRadius,
    avatarColor: cs(document.querySelector('.acct-trigger .avatar'))?.color,
    avatarBg: cs(document.querySelector('.acct-trigger .avatar'))?.backgroundColor,
    brandText: document.querySelector('.sidebar-brand .brand-text')?.textContent?.trim() || '',
    brandTag: document.querySelector('.sidebar-brand .brand-tag')?.textContent?.trim() || '',
    menuHidden: cs(document.querySelector('#menu-toggle'))?.display === 'none',
  };
});

const radius = Number.parseFloat(String(info.acctRadius || '0'));
const ok = info.hash.includes('/overview')
  && info.sideDisplay === 'flex'
  && info.sideWidth >= 250
  && info.sideWidth <= 280
  && info.hasMarkTile
  && info.hasTopbarStart
  && info.hasGroups
  && info.hasCta
  && info.hasSearch
  && info.hasHealth
  && info.topbarBrandDisplay === 'none'
  && info.crumbsDisplay === 'flex'
  && info.crumbsTransform === 'none'
  && info.crumbHome
  && info.crumbCurrentId
  && info.menuHidden
  && radius >= 20
  && errors.filter((e) => !/favicon/.test(e)).length === 0;

console.log(JSON.stringify({ ok, info, consoleErrors: errors }, null, 2));
await browser.close();
if (!ok) process.exit(1);
