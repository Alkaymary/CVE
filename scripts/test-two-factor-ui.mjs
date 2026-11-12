import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const baseUrl = process.argv[2] || 'http://127.0.0.1:3100';
const outputDir = join(tmpdir(), 'cvem-two-factor-ui');
const axePath = fileURLToPath(new URL('../node_modules/axe-core/axe.min.js', import.meta.url));
mkdirSync(outputDir, { recursive: true });

const user = {
  id: 77,
  username: 'mfa-test',
  displayName: 'MFA Test',
  role: 'admin',
  isActive: true,
  mfaEnabled: false,
  mfaRequired: false,
};

const qrDataUrl = `data:image/svg+xml;base64,${Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><rect width="240" height="240" fill="#fff"/><rect x="24" y="24" width="192" height="192" fill="#142337"/></svg>',
).toString('base64')}`;

const recoveryCodes = Array.from(
  { length: 10 },
  (_, index) => `CVEM-${String(index).padStart(5, '0')}-ABCDE`,
);

function apiResponse(route, status, body) {
  return route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

function session() {
  return {
    accessToken: 'browser-test-token',
    user,
    mfaRequired: false,
    mfaSetupRequired: false,
  };
}

async function installApiMocks(page, observed, loginMode = 'verify') {
  let mfaEnabled = false;
  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const method = request.method();
    if (path === '/api/auth/login' && method === 'POST') {
      return apiResponse(route, 200, loginMode === 'setup'
        ? {
          challengeToken: 'browser-setup-challenge',
          mfaRequired: false,
          mfaSetupRequired: true,
        }
        : {
          challengeToken: 'browser-challenge',
          mfaRequired: true,
          mfaSetupRequired: false,
        });
    }
    if (path === '/api/auth/login/setup/start' && method === 'POST') {
      return apiResponse(route, 200, {
        secret: 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP',
        otpauthUri: 'otpauth://totp/CVEM:mfa-test',
        qrCodeDataUrl: qrDataUrl,
      });
    }
    if (path === '/api/auth/login/setup/confirm' && method === 'POST') {
      return apiResponse(route, 200, {
        ...session(),
        recoveryCodes,
      });
    }
    if (path === '/api/auth/login/verify' && method === 'POST') {
      return apiResponse(route, 200, session());
    }
    if (path === '/api/auth/2fa/status' && method === 'GET') {
      return apiResponse(route, 200, {
        enabled: mfaEnabled,
        required: false,
        recoveryCodesRemaining: mfaEnabled ? 10 : 0,
      });
    }
    if (path === '/api/auth/2fa/setup/start' && method === 'POST') {
      return apiResponse(route, 200, {
        secret: 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP',
        otpauthUri: 'otpauth://totp/CVEM:mfa-test',
        qrCodeDataUrl: qrDataUrl,
      });
    }
    if (path === '/api/auth/2fa/setup/confirm' && method === 'POST') {
      mfaEnabled = true;
      return apiResponse(route, 200, {
        user: { ...user, mfaEnabled: true },
        recoveryCodes,
      });
    }
    if (path === '/api/ai/status') return apiResponse(route, 200, { configured: false });
    if (path === '/api/users' && method === 'POST') {
      observed.createdUserPayload = request.postDataJSON();
      return apiResponse(route, 201, {
        ...observed.createdUserPayload,
        id: 78,
        isActive: true,
        mfaEnabled: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
    if (path === '/api/users') return apiResponse(route, 200, []);
    return apiResponse(route, 404, { message: `No mock for ${method} ${path}` });
  });
}

async function assertNoOverflow(page, label) {
  const metrics = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  assert.ok(
    metrics.document <= metrics.viewport,
    `${label} overflows: ${metrics.document}px document in ${metrics.viewport}px viewport`,
  );
  return metrics;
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
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const observed = { createdUserPayload: null };
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('Failed to load resource')) {
      consoleErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await installApiMocks(page, observed);

  await page.goto(`${baseUrl}/#login`, { waitUntil: 'networkidle' });
  await page.locator('#login-user').fill('mfa-test');
  await page.locator('#login-pass').fill('private-password');
  await page.locator('#login-go').click();
  await page.locator('#login-mfa-step:not([hidden])').waitFor();
  assert.equal(await page.locator('#login-mfa-code').isVisible(), true);
  await assertA11y(page, 'login verification');
  await page.screenshot({ path: join(outputDir, 'login-mfa.png'), fullPage: true });

  await page.locator('#login-mfa-code').fill('123456');
  await page.locator('#login-go').click();
  await page.waitForFunction(() => localStorage.getItem('cvem-token') === 'browser-test-token');
  await page.waitForURL('**/#dashboard');

  await page.evaluate(() => {
    localStorage.setItem('cvem-token', 'browser-test-token');
    localStorage.setItem('cvem-user', JSON.stringify({
      id: 77,
      username: 'mfa-test',
      displayName: 'MFA Test',
      role: 'admin',
      isActive: true,
      mfaEnabled: false,
      mfaRequired: false,
    }));
  });
  await page.goto(`${baseUrl}/#settings`, { waitUntil: 'networkidle' });
  await page.locator('#mfa-security-title').waitFor();
  await page.screenshot({ path: join(outputDir, 'settings-security.png'), fullPage: true });

  await page.locator('#nu-name').fill('new-mfa-user');
  await page.locator('#nu-display').fill('New MFA User');
  await page.locator('#nu-pass').fill('private-password');
  await page.locator('label:has(input[name="nu-role"][value="analyst"])').click();
  assert.equal(await page.locator('input[name="nu-role"][value="analyst"]').isChecked(), true);
  await page.locator('#nu-mfa-required').check();
  const createUserRequest = page.waitForRequest(
    (request) => request.url().endsWith('/api/users') && request.method() === 'POST',
  );
  await page.locator('#nu-add').click();
  await createUserRequest;
  assert.equal(observed.createdUserPayload?.role, 'analyst');
  assert.equal(observed.createdUserPayload?.mfaRequired, true);

  await page.locator('#mfa-setup-open').click();
  await page.locator('#mfa-current-password').fill('private-password');
  await page.locator('#mfa-start-go').click();
  await page.locator('#mfa-confirm-code').waitFor();
  assert.equal(await page.locator('.mfa-qr').isVisible(), true);
  await page.screenshot({ path: join(outputDir, 'settings-setup.png'), fullPage: true });
  await page.locator('#mfa-confirm-code').fill('123456');
  await page.locator('#mfa-confirm-go').click();
  await page.locator('.mfa-recovery').waitFor();
  assert.equal(await page.locator('.mfa-recovery-grid li').count(), 10);
  await assertA11y(page, 'settings enrollment');
  await page.screenshot({ path: join(outputDir, 'settings-recovery-codes.png'), fullPage: true });

  const desktop = await assertNoOverflow(page, 'settings desktop');
  await page.setViewportSize({ width: 320, height: 720 });
  const mobile = await assertNoOverflow(page, 'settings 320px');
  await page.screenshot({ path: join(outputDir, 'settings-mobile.png'), fullPage: true });

  assert.deepEqual(consoleErrors, []);
  assert.deepEqual(pageErrors, []);
  console.log(`PASS login verification step visible`);
  console.log(`PASS registration requires MFA when selected`);
  console.log(`PASS settings enrollment and 10 recovery codes rendered`);
  console.log(`PASS no horizontal overflow: ${desktop.document}/${desktop.viewport}, ${mobile.document}/${mobile.viewport}`);
  console.log(`Screenshots: ${outputDir}`);
  await context.close();

  const setupContext = await browser.newContext({ viewport: { width: 1000, height: 800 } });
  const setupPage = await setupContext.newPage();
  await installApiMocks(setupPage, { createdUserPayload: null }, 'setup');
  await setupPage.goto(`${baseUrl}/#login`, { waitUntil: 'networkidle' });
  await setupPage.locator('#login-user').fill('new-mfa-user');
  await setupPage.locator('#login-pass').fill('private-password');
  await setupPage.locator('#login-go').click();
  await setupPage.locator('#login-provision:not([hidden])').waitFor();
  await setupPage.locator('#login-mfa-code').fill('123456');
  await setupPage.locator('#login-go').click();
  await setupPage.locator('#login-recovery-step .mfa-recovery').waitFor();
  await setupPage.waitForTimeout(2_100);
  assert.equal(new URL(setupPage.url()).hash, '#login');
  assert.equal(await setupPage.locator('.mfa-recovery-grid li').count(), 10);
  await setupPage.locator('#login-go').click();
  await setupPage.waitForURL('**/#dashboard');
  console.log('PASS first-login mandatory enrollment and recovery-code handoff');
  await setupContext.close();
} finally {
  await browser.close();
}
