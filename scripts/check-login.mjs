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

const base = process.env.CONSOLE_URL ?? 'http://127.0.0.1:4300';
const out = 'site/.shots';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));

await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/40-login-3d-light.png` });

// The globe must spin, packets draw on, and projectiles must ride their arcs.
const motion = await page.evaluate(() => {
  const gsapLoaded = typeof window.gsap === 'object' && !!window.gsap;
  const motionPathLoaded = typeof window.MotionPathPlugin === 'object' && !!window.MotionPathPlugin;
  const radarTweens = gsapLoaded ? window.gsap.getTweensOf('.soc-radar').length : 0;
  const ledTweens = gsapLoaded ? window.gsap.getTweensOf('.server-leds .led-a').length : 0;
  const serverPresent = !!document.querySelector('.server');
  const attacks = document.querySelectorAll('.scene-attack').length;
  const projectiles = document.querySelectorAll('.scene-attack .projectile').length;
  const projectileTweens = gsapLoaded ? window.gsap.getTweensOf('.scene-attack .projectile').length : 0;
  return { gsapLoaded, motionPathLoaded, radarTweens, ledTweens, serverPresent, attacks, projectiles, projectileTweens };
});

// A projectile must physically move between two samples.
const p0 = await page.evaluate(() => {
  const el = document.querySelector('.scene-attack .projectile');
  const r = el.getBoundingClientRect();
  return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
});
await page.waitForTimeout(1400);
const p1 = await page.evaluate(() => {
  const el = document.querySelector('.scene-attack .projectile');
  const r = el.getBoundingClientRect();
  return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
});
const projectileMoved = p0[0] !== p1[0] || p0[1] !== p1[1];

// Reduced motion must leave the scene static (no GSAP tweens).
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(600);
const reduced = await page.evaluate(() => {
  const gsapLoaded = typeof window.gsap === 'object' && !!window.gsap;
  return gsapLoaded ? window.gsap.getTweensOf('.soc-radar').length : -1;
});
await page.emulateMedia({ reducedMotion: 'no-preference' });
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(700);

await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/41-login-3d-night.png` });
await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });

// A real sign-in must still work.
await page.fill('#username', env.CONSOLE_ADMIN_USER);
await page.fill('#password', env.CONSOLE_ADMIN_PASS);
await page.click('#login-submit');
await page.waitForTimeout(2200);
const appVisible = await page.isVisible('#app-view');

// Narrow desktop: the panel must not collide with the form.
await page.setViewportSize({ width: 1000, height: 860 });
await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch { /* ignore */ } });
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/42-login-3d-1000.png` });

console.log(JSON.stringify({ ...motion, projectileMoved, reducedAnimations: reduced, appVisible, consoleErrors: errors }, null, 2));
await browser.close();
