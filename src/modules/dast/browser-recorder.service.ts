import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { chromium, Browser, BrowserContext, Page } from 'playwright-core';

export interface RecordedStep {
  action: 'goto' | 'fill' | 'click' | 'wait';
  url?: string;
  selector?: string;
  value?: string;
  valueRef?: string;
  ms?: number;
}

interface Recording { id: string; assetId: number; browser: Browser; context: BrowserContext; page: Page; steps: RecordedStep[]; startedAt: string; }

@Injectable()
export class BrowserRecorderService {
  private readonly recordings = new Map<string, Recording>();

  async start(assetId: number) {
    const id = randomUUID();
    const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.CHROME_PATH || undefined, headless: false });
    const context = await browser.newContext({ ignoreHTTPSErrors: true, serviceWorkers: 'block' });
    const steps: RecordedStep[] = [];
    await context.exposeFunction('__cvemRecord', (step: RecordedStep) => { if (steps.length < 500) steps.push(step); });
    await context.addInitScript(`(() => {
      const selector = (el) => {
        if (el.id) return '#' + CSS.escape(el.id);
        const name = el.getAttribute('name');
        if (name) return el.tagName.toLowerCase() + '[name="' + CSS.escape(name) + '"]';
        return el.tagName.toLowerCase();
      };
      document.addEventListener('click', (event) => { const base = event.target; const target = base && base.nodeType === 1 ? base.closest('button,a,input,select,textarea') : null; if (target) window.__cvemRecord({ action: 'click', selector: selector(target) }); }, true);
      const captureValue = (target) => { if (!target?.matches?.('input,textarea,select')) return; const sensitive = target.type === 'password' || /pass|token|secret|key/i.test(target.name || ''); window.__cvemRecord({ action: 'fill', selector: selector(target), ...(sensitive ? { valueRef: 'password' } : { value: target.value }) }); };
      document.addEventListener('input', (event) => captureValue(event.target), true);
      document.addEventListener('change', (event) => captureValue(event.target), true);
    })()`);
    const page = await context.newPage();
    page.on('framenavigated', (frame) => { if (frame === page.mainFrame() && /^https?:/i.test(frame.url()) && steps.at(-1)?.url !== frame.url()) steps.push({ action: 'goto', url: frame.url() }); });
    this.recordings.set(id, { id, assetId, browser, context, page, steps, startedAt: new Date().toISOString() });
    return { id, assetId, url: 'about:blank', startedAt: new Date().toISOString() };
  }

  async stop(id: string) {
    const recording = this.recordings.get(id);
    if (!recording) throw new NotFoundException('Browser recording not found');
    this.recordings.delete(id);
    await recording.browser.close();
    return { id, assetId: recording.assetId, steps: recording.steps, startedAt: recording.startedAt, stoppedAt: new Date().toISOString() };
  }

  async preview(steps: RecordedStep[]) {
    const browser = await chromium.launch({ channel: 'chromium', executablePath: process.env.CHROME_PATH || undefined, headless: false });
    const context = await browser.newContext({ ignoreHTTPSErrors: true, serviceWorkers: 'block' });
    const page = await context.newPage();
    const results: Array<{ index: number; action: string; status: 'completed' | 'skipped' | 'failed'; error?: string }> = [];
    for (let index = 0; index < steps.length; index++) {
      const step = steps[index];
      try {
        if (step.action === 'goto' && step.url) await page.goto(step.url, { waitUntil: 'domcontentloaded', timeout: 20_000 });
        else if (step.action === 'fill' && step.selector) {
          if (step.valueRef) { results.push({ index, action: step.action, status: 'skipped', error: `Requires Vault reference: ${step.valueRef}` }); continue; }
          await page.locator(step.selector).fill(step.value || '', { timeout: 5_000 });
        } else if (step.action === 'click' && step.selector) await page.locator(step.selector).click({ timeout: 5_000 });
        else if (step.action === 'wait') await page.waitForTimeout(Math.min(step.ms || 500, 10_000));
        results.push({ index, action: step.action, status: 'completed' });
      } catch (error) { results.push({ index, action: step.action, status: 'failed', error: error instanceof Error ? error.message : String(error) }); }
    }
    return { results, browserOpen: true };
  }
}
