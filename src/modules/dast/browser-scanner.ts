import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { chromium, Browser, BrowserContext } from 'playwright-core';
import { Evidence, FormProof, ScanCoverage, ZapAlert } from './dast.types';
import { ScanPolicy, redactUrl, redactText } from './scan-policy';

export interface BrowserAuthSession {
  loginUrl?: string;
  usernameSelector?: string;
  passwordSelector?: string;
  submitSelector?: string | null;
  successSelector?: string | null;
  username?: string;
  password?: string;
  cookies?: Array<{ name: string; value: string; domain: string; path?: string; secure?: boolean; httpOnly?: boolean }>;
  headers?: Record<string, string>;
  script?: Array<{ action: 'goto' | 'fill' | 'click' | 'wait'; url?: string; selector?: string; valueRef?: string; value?: string; ms?: number }>;
}

@Injectable()
export class BrowserScanner {
  private async open(proxy: string, policy: ScanPolicy, signal: AbortSignal, allowPost = false, auth?: BrowserAuthSession): Promise<{ browser: Browser; context: BrowserContext }> {
    signal.throwIfAborted();
    const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.CHROME_PATH || undefined, headless: true, proxy: { server: proxy }, timeout: 30_000 });
    try {
      const context = await browser.newContext({ ignoreHTTPSErrors: true, serviceWorkers: 'block', acceptDownloads: false, extraHTTPHeaders: auth?.headers });
      if (auth?.cookies?.length) await context.addCookies(auth.cookies.map((cookie) => ({ ...cookie, path: cookie.path || '/' })));
      await context.route('**/*', async (route) => {
        const method = route.request().method();
        const allowedPost = method === 'POST' && (allowPost || policy.profile.fullScan) && isSafeFormPath(new URL(route.request().url()).pathname);
        if (!policy.allows(route.request().url()) || !(method === 'GET' || method === 'HEAD' || allowedPost)) await route.abort('blockedbyclient');
        else await route.continue();
      });
      const close = () => { void browser.close().catch(() => {}); };
      signal.addEventListener('abort', close, { once: true });
      browser.on('disconnected', () => signal.removeEventListener('abort', close));
      if (signal.aborted) { await browser.close(); signal.throwIfAborted(); }
      return { browser, context };
    } catch (error) { await browser.close(); throw error; }
  }

  async crawl(proxy: string, policy: ScanPolicy, signal: AbortSignal, checkpoint: () => Promise<void>, progress: (coverage: ScanCoverage) => Promise<void>, auth?: BrowserAuthSession): Promise<{ coverage: ScanCoverage; version: string; visitedRaw: string[]; formProofs: FormProof[] }> {
    const { browser, context } = await this.open(proxy, policy, signal, !!auth, auth);
    const coverage: ScanCoverage = { visited: [], failed: [], blockedRequests: 0, pageLimitReached: false, authenticated: false, formsSubmitted: false, activeProgress: null, alertsTruncated: false };
    const visitedRaw: string[] = [];
    const formProofs: FormProof[] = [];
    const queued = [policy.target], seen = new Set<string>();
    context.on('requestfailed', (request) => { if (request.failure()?.errorText.includes('ERR_BLOCKED')) coverage.blockedRequests++; });
    try {
      const page = await context.newPage();
      page.on('dialog', (dialog) => { void dialog.dismiss(); });
      page.on('popup', (popup) => { void popup.close(); });
      if (auth?.script?.length) {
        await executeBrowserScript(page, auth.script, signal);
        coverage.authenticated = true;
      } else if (auth?.loginUrl) {
        await login(page, auth, signal);
        coverage.authenticated = true;
      }
      while (queued.length && seen.size < policy.profile.maxPages) {
        await checkpoint(); signal.throwIfAborted();
        const raw = queued.shift()!;
        if (seen.has(raw) || !policy.allows(raw)) continue;
        seen.add(raw);
        try {
          const response = await page.goto(raw, { waitUntil: 'domcontentloaded', timeout: 20_000 });
          await page.waitForTimeout(800);
          if (!policy.allows(page.url()) || !response || response.status() >= 400) throw new Error(response ? `HTTP ${response.status()} or out-of-scope redirect` : 'No document response');
          const finalUrl = page.url();
          visitedRaw.push(finalUrl);
          coverage.visited.push(redactUrl(finalUrl));
          const links = await page.evaluate<string[]>(`Array.from(document.querySelectorAll('a[href]'), a => a.href)`);
          for (const link of links.slice(0, 500)) {
            const url = new URL(link); url.hash = '';
            if (policy.allows(url.href) && !seen.has(url.href) && !queued.includes(url.href) && queued.length < 500) queued.push(url.href);
          }
          if (policy.profile.fullScan) {
            const proofs = await submitSafeForms(page, policy, signal);
            formProofs.push(...proofs);
            coverage.formsSubmitted = coverage.formsSubmitted || proofs.length > 0;
          }
        } catch (error) {
          signal.throwIfAborted();
          coverage.failed.push({ url: redactUrl(raw), reason: redactText(error instanceof Error ? error.message : String(error), 300) });
        }
        await progress(coverage);
      }
      coverage.pageLimitReached = queued.length > 0;
      return { coverage, version: browser.version(), visitedRaw: [...new Set(visitedRaw)], formProofs };
    } finally { await browser.close(); }
  }

  /** Reviewed query-based reflected-XSS proof. No model-generated code or payload. */
  async verifyXss(alert: ZapAlert, proxy: string, policy: ScanPolicy, signal: AbortSignal): Promise<Evidence | null> {
    if (alert.pluginId !== '40012' || !alert.param || !policy.allows(alert.url)) return null;
    const target = new URL(alert.url);
    if (!target.searchParams.has(alert.param)) return null;
    const canary = `cvem-${randomUUID()}`;
    target.searchParams.set(alert.param, `"><svg onload="alert('${canary}')">`);
    if (!policy.allows(target.href)) return null;
    const { browser, context } = await this.open(proxy, policy, signal);
    try {
      const page = await context.newPage();
      let executed = false;
      page.on('dialog', (dialog) => { if (dialog.type() === 'alert' && dialog.message() === canary) executed = true; void dialog.dismiss(); });
      await page.goto(target.href, { waitUntil: 'domcontentloaded', timeout: 15_000 });
      await page.waitForTimeout(1200);
      if (!executed) return null;
      return {
        source: 'browser', observedAt: new Date().toISOString(), requestUrl: redactUrl(target.href), method: 'GET', canary,
        expected: 'A unique, server-controlled canary must execute as a browser alert; text reflection alone is insufficient.',
        observed: `Browser executed the unique alert canary ${canary}. Proof applies to reflected XSS at this URL/parameter, not automatically to a CVE.`,
      };
    } finally { await browser.close(); }
  }
}

async function login(page: import('playwright-core').Page, auth: BrowserAuthSession, signal: AbortSignal): Promise<void> {
  signal.throwIfAborted();
  if (!auth.loginUrl || !auth.usernameSelector || !auth.passwordSelector || auth.username === undefined || auth.password === undefined) throw new Error('Incomplete browser login Vault secret');
  await page.goto(auth.loginUrl, { waitUntil: 'domcontentloaded', timeout: 20_000 });
  await page.locator(auth.usernameSelector).fill(auth.username, { timeout: 5_000 });
  await page.locator(auth.passwordSelector).fill(auth.password, { timeout: 5_000 });
  if (auth.submitSelector) {
    const submit = page.locator(auth.submitSelector);
    if (await submit.count()) await submit.first().click({ timeout: 5_000 });
    else await page.locator(auth.passwordSelector).press('Enter');
  } else await page.locator(auth.passwordSelector).press('Enter');
  await page.waitForLoadState('domcontentloaded', { timeout: 15_000 }).catch(() => {});
  if (auth.successSelector) await page.locator(auth.successSelector).waitFor({ state: 'visible', timeout: 10_000 });
}

async function executeBrowserScript(page: import('playwright-core').Page, steps: BrowserAuthSession['script'], signal: AbortSignal): Promise<void> {
  for (const step of steps || []) {
    signal.throwIfAborted();
    if (step.action === 'goto' && step.url) await page.goto(step.url, { waitUntil: 'domcontentloaded', timeout: 20_000 });
    else if (step.action === 'fill' && step.selector) await page.locator(step.selector).fill(step.value || '', { timeout: 5_000 });
    else if (step.action === 'click' && step.selector) await page.locator(step.selector).click({ timeout: 5_000 });
    else if (step.action === 'wait') await page.waitForTimeout(Math.min(step.ms || 500, 10_000));
  }
}

function isSafeFormPath(pathname: string): boolean {
  return /(?:^|\/)(?:login|signin|sign-in|auth|search|query|filter)(?:[/?#.;_-]|$)/i.test(pathname);
}

async function submitSafeForms(page: import('playwright-core').Page, policy: ScanPolicy, signal: AbortSignal): Promise<FormProof[]> {
  const proofs: FormProof[] = [];
  const currentUrl = page.url();
  const forms = await page.locator('form').evaluateAll((elements, baseUrl) => (elements as any[]).map((element: any) => ({
    action: new URL(element.getAttribute('action') || baseUrl, baseUrl).href,
    method: element.getAttribute('method') || 'get',
    fields: [...element.querySelectorAll('input, textarea, select')].map((field: any) => ({ name: field.getAttribute('name') || '', type: field.getAttribute('type') || 'text' })),
  })), currentUrl);
  for (const form of forms.slice(0, 10)) {
    signal.throwIfAborted();
    if (form.method.toUpperCase() !== 'POST' || !policy.allows(form.action) || !isSafeFormPath(new URL(form.action).pathname)) continue;
    const injectable = form.fields.find((field) => /^(?:user(name)?|email|login|query|q|search)$/i.test(field.name) && !['password', 'hidden', 'submit'].includes(field.type));
    if (!injectable?.name) continue;
    const canary = `cvem-sqli-${Date.now()}`;
    const locator = page.locator('form').first();
    if (!(await locator.count())) continue;
    const input = locator.locator(`[name="${injectable.name.replace(/"/g, '\\"')}"]`).first();
    if (!(await input.count())) continue;
    await input.fill(`' OR '${canary}'='${canary}' -- `);
    const password = locator.locator('input[type="password"]').first();
    if (await password.count()) await password.fill('cvem-test-password');
    const before = await page.content();
    await Promise.all([page.waitForLoadState('domcontentloaded', { timeout: 10_000 }).catch(() => {}), locator.locator('button[type="submit"], input[type="submit"], button').first().click({ timeout: 5_000 }).catch(() => {})]);
    const after = await page.content();
    if (/\/login(?:[/?#]|$)/i.test(new URL(form.action).pathname) && /logged in|welcome/i.test(after) && !/logged in|welcome/i.test(before)) {
      proofs.push({ url: form.action, method: 'POST', parameter: injectable.name, kind: 'sqli', canary, observed: 'The login form accepted the SQLi canary and returned an authenticated response.' });
    }
    await page.goto(policy.target, { waitUntil: 'domcontentloaded', timeout: 15_000 }).catch(() => {});
  }
  return proofs;
}
