import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const baseUrl = process.argv[2] || 'http://127.0.0.1:3100';
const outputDir = join(tmpdir(), 'cvem-telegram-ui');
const axePath = fileURLToPath(new URL('../node_modules/axe-core/axe.min.js', import.meta.url));
mkdirSync(outputDir, { recursive: true });

const user = {
  id: 77,
  username: 'telegram-admin',
  displayName: 'Telegram Admin',
  role: 'admin',
  isActive: true,
  mfaEnabled: false,
  mfaRequired: false,
};

const subscriptions = [
  { id: 1, name: 'SOC Alerts', chatIds: ['-1001'], events: ['finding.created'], active: true, updatedAt: '2026-10-24T12:00:00.000Z' },
  { id: 2, name: 'Asset Owners', chatIds: ['-1002'], events: ['asset.updated'], active: true, updatedAt: '2026-10-24T12:10:00.000Z' },
  { id: 3, name: 'Corpus Operations', chatIds: ['-1003'], events: ['sync.failed'], active: false, updatedAt: '2026-10-24T12:20:00.000Z' },
];

const events = [
  { name: 'finding.created', category: 'finding', description: 'A new finding was created.' },
  { name: 'finding.updated', category: 'finding', description: 'A finding was updated.' },
  { name: 'asset.created', category: 'asset', description: 'An asset was created.' },
  { name: 'asset.updated', category: 'asset', description: 'An asset was updated.' },
  { name: 'sync.started', category: 'sync', description: 'A sync started.' },
  { name: 'sync.succeeded', category: 'sync', description: 'A sync succeeded.' },
  { name: 'sync.failed', category: 'sync', description: 'A sync failed.' },
  { name: 'auth.login', category: 'auth', description: 'A user signed in.' },
  { name: 'user.created', category: 'user', description: 'A user was created.' },
  { name: 'scan.created', category: 'scan', description: 'A scan was queued.' },
];

function json(route, body, status = 200) {
  return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

async function installApiMocks(page) {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path === '/api/auth/me') return json(route, user);
    if (path === '/api/delivery/telegram-subscriptions') return json(route, subscriptions);
    if (path === '/api/delivery/stats') {
      return json(route, { total: 42, delivered: 36, pending: 4, dead: 2 });
    }
    if (path === '/api/delivery/deliveries') return json(route, Array.from({ length: 24 }, (_, index) => ({
      deliveryId: `delivery-${index + 1}`,
      event: events[index % events.length].name,
      status: index === 0 ? 'dead' : index < 4 ? 'pending' : 'delivered',
      attempts: index === 0 ? 8 : 1,
      maxAttempts: 8,
      responseStatus: index === 0 ? 502 : 200,
      lastError: index === 0 ? 'Telegram temporarily unavailable' : null,
      createdAt: '2026-10-24T12:00:00.000Z',
    })));
    if (path === '/api/delivery/telegram/status') {
      return json(route, {
        configured: true,
        service: { apiBase: 'https://api.telegram.org' },
      });
    }
    if (path === '/api/delivery/events') return json(route, events);
    if (path === '/api/ai/status') return json(route, { configured: false });
    if (path === '/api/sync/status') return json(route, { running: false, lastRun: null });
    if (path === '/api/notifications') return json(route, { items: [], unreadCount: 0 });
    return json(route, {});
  });
}

async function assertNoOverflow(page, label) {
  const dimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  assert.ok(
    dimensions.document <= dimensions.viewport,
    `${label}: ${dimensions.document}px document width exceeds ${dimensions.viewport}px viewport`,
  );
  return dimensions;
}

async function assertA11y(page, label) {
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    const result = await axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
      },
    });
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.length,
    }));
  });
  assert.deepEqual(violations, [], `${label} has axe violations`);
  console.log(`PASS axe WCAG A/AA: ${label} (0 violations)`);
}

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1728, height: 1020 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await installApiMocks(page);
  await page.addInitScript((sessionUser) => {
    localStorage.setItem('cvem-token', 'telegram-ui-test');
    localStorage.setItem('cvem-user', JSON.stringify(sessionUser));
  }, user);

  await page.goto(`${baseUrl}/#integrations/telegram`, { waitUntil: 'networkidle' });
  await page.locator('.tg-control-menu').waitFor();
  await page.evaluate(() => document.fonts.ready);

  assert.equal(await page.locator('.tg-action-card').count(), 4);
  assert.equal(await page.locator('.tg-action-primary').count(), 1);
  assert.equal(await page.locator('.tg-action-watermark').count(), 4);
  assert.equal(await page.locator('.tg-action-watermark').evaluateAll((items) =>
    items.every((item) => Number.parseFloat(getComputedStyle(item).opacity) < 0.1)), true);

  const actionHeights = await page.locator('.tg-page-toolbar .btn').evaluateAll((buttons) =>
    buttons.map((button) => Math.round(button.getBoundingClientRect().height)));
  assert.ok(actionHeights.length >= 2);
  assert.equal(new Set(actionHeights).size, 1);

  const leadWidth = await page.locator('.tg-action-primary').evaluate((element) => element.getBoundingClientRect().width);
  const secondaryWidths = await page.locator('.tg-action-list .tg-action-card').evaluateAll((items) =>
    items.map((item) => item.getBoundingClientRect().width));
  assert.ok(leadWidth > Math.max(...secondaryWidths));

  await assertA11y(page, 'Telegram menu');
  await page.locator('.tg-action-primary').hover();
  await assertA11y(page, 'Telegram lead hover');
  await page.locator('.tg-action-list .tg-action-card').first().hover();
  await assertA11y(page, 'Telegram secondary hover');
  const desktop = await assertNoOverflow(page, 'Telegram menu desktop');
  await page.screenshot({ path: join(outputDir, 'telegram-menu-desktop.png'), fullPage: true });

  const mobile = [];
  for (const width of [320, 390, 414]) {
    await page.setViewportSize({ width, height: 844 });
    mobile.push(await assertNoOverflow(page, `Telegram menu ${width}px`));
    if (width === 390) {
      await page.screenshot({ path: join(outputDir, 'telegram-menu-mobile.png'), fullPage: true });
    }
    if (width === 320) {
      await page.screenshot({ path: join(outputDir, 'telegram-menu-320.png'), fullPage: true });
    }
  }
  await page.setViewportSize({ width: 320, height: 844 });
  await page.evaluate(() => { document.documentElement.style.fontSize = '20px'; });
  const scaled = await assertNoOverflow(page, 'Telegram menu 320px at 125% text scale');
  await page.screenshot({ path: join(outputDir, 'telegram-menu-320-scaled.png'), fullPage: true });
  await page.evaluate(() => { document.documentElement.style.fontSize = ''; });

  await page.setViewportSize({ width: 1728, height: 1020 });
  for (const [view, label] of [
    ['audit', 'التدقيق'],
    ['settings', 'الإعدادات'],
    ['templates', 'القوالب'],
    ['subscriptions', 'الاشتراكات'],
  ]) {
    await page.locator(`a[href="#integrations/telegram/${view}"]`).first().click();
    await page.waitForURL(`**/#integrations/telegram/${view}`);
    await page.locator('.tg-section-nav').waitFor();
    assert.equal(await page.locator('.tg-section-links a.active').textContent(), label);
    if (view === 'subscriptions') {
      await page.screenshot({ path: join(outputDir, 'telegram-subscriptions.png'), fullPage: true });
    }
    await page.locator('.tg-return-menu').click();
    await page.waitForURL('**/#integrations/telegram/menu');
    await page.locator('.tg-control-menu').waitFor();
  }
  await assertA11y(page, 'Telegram menu after navigation');
  assert.deepEqual(pageErrors, []);

  console.log(`PASS action buttons share ${actionHeights[0]}px height`);
  console.log(`PASS primary action leads: ${leadWidth}px vs ${secondaryWidths.join(', ')}px`);
  console.log(`PASS no horizontal overflow: ${desktop.document}/${desktop.viewport}, ${mobile.map((entry) => `${entry.document}/${entry.viewport}`).join(', ')}, scaled ${scaled.document}/${scaled.viewport}`);
  console.log(`Screenshots: ${outputDir}`);
  await context.close();
} finally {
  await browser.close();
}
