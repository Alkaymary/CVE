import { Injectable, Logger } from '@nestjs/common';
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { chromium, BrowserContext, Worker } from 'playwright-core';
import { DetectedTech, TECH_DETECTOR, TechDetector } from '../../core/contracts/tech.contracts';

const EXTENSION_ID = 'gppongmhjkpfnbhagpmjfkannfbllamg';

export interface WappalyzerTechnology {
  name: string;
  slug?: string;
  version?: string | null;
  confidence?: number;
  cpe?: string | null;
  icon?: string | null;
}

/** Known CPE identities for technologies whose extension signature has no CPE. */
const IDENTITIES: Record<string, [string, string]> = {
  'wordpress': ['wordpress', 'wordpress'],
  'joomla': ['joomla', 'joomla'],
  'drupal': ['drupal', 'drupal'],
  'laravel': ['laravel', 'laravel'],
  'django': ['djangoproject', 'django'],
  'ruby-on-rails': ['rubyonrails', 'rails'],
  'php': ['php', 'php'],
  'asp-net-core': ['microsoft', 'asp.net_core'],
  'express': ['expressjs', 'express'],
  'next-js': ['vercel', 'next.js'],
  'nuxt-js': ['nuxt', 'nuxt'],
  'react': ['facebook', 'react'],
  'vue-js': ['vuejs', 'vue'],
  'angular': ['angular', 'angular'],
  'jquery': ['jquery', 'jquery'],
  'bootstrap': ['getbootstrap', 'bootstrap'],
  'apache-http-server': ['apache', 'http_server'],
  'nginx': ['nginx', 'nginx'],
  'microsoft-iis': ['microsoft', 'iis'],
  'varnish': ['varnish-software', 'varnish_cache'],
  'elementor': ['elementor', 'elementor'],
  'woocommerce': ['woocommerce', 'woocommerce'],
};

export function mapWappalyzerTechnologies(technologies: WappalyzerTechnology[]): DetectedTech[] {
  const found = new Map<string, DetectedTech>();
  for (const technology of technologies) {
    if (!technology.name?.trim()) continue;
    const slug = technology.slug || technology.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    // Wappalyzer ships CPE 2.3 strings and some older signatures use CPE 2.2.
    const cpe = /^(?:cpe:2\.3:|cpe:\/)[aho]:([^:]+):([^:]+)/.exec(technology.cpe ?? '');
    const identity = cpe && ![cpe[1], cpe[2]].some((part) => part === '*' || part === '-')
      ? [cpe[1].replace(/\\(.)/g, '$1'), cpe[2].replace(/\\(.)/g, '$1')]
      : IDENTITIES[slug];
    const result: DetectedTech = {
      name: technology.name,
      vendor: identity?.[0] ?? '',
      product: identity?.[1] ?? slug,
      version: technology.version?.trim() || null,
      confidence: (technology.confidence ?? 0) >= 100 ? 'certain' : 'tentative',
      matchable: !!identity,
      icon: technology.icon || null,
    };
    const key = `${result.vendor}:${result.product}`;
    const existing = found.get(key);
    if (!existing) found.set(key, result);
    else {
      if (!existing.version && result.version) existing.version = result.version;
      if (result.confidence === 'certain') existing.confidence = 'certain';
    }
  }
  return [...found.values()];
}

/** Detect with the actual Wappalyzer MV3 extension in an isolated headless profile. */
@Injectable()
export class TechDetectService implements TechDetector {
  private readonly logger = new Logger(TechDetectService.name);

  async detect(rawUrl: string): Promise<DetectedTech[]> {
    const trimmed = rawUrl.trim();
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
      throw new Error('Technology detection requires an HTTP(S) URL without credentials');
    }
    const extensionPath = findWappalyzerExtension();
    const timeout = envMilliseconds('TECH_DETECTION_TIMEOUT_MS', 45_000, 10_000, 180_000);
    const settleMs = envMilliseconds('TECH_DETECTION_SETTLE_MS', 8_000, 6_000, 30_000);
    let context: BrowserContext | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      context = await chromium.launchPersistentContext('', {
        channel: 'chromium',
        executablePath: process.env.CHROME_PATH || undefined,
        headless: true,
        timeout,
        // Playwright disables extensions by default; explicitly re-enable them.
        ignoreDefaultArgs: ['--disable-extensions'],
        args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
      });
      const scan = this.scan(context, url.href, timeout, settleMs);
      const technologies = await Promise.race([
        scan,
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error(`Wappalyzer scan timed out after ${timeout}ms`)), timeout);
        }),
      ]);
      return mapWappalyzerTechnologies(technologies);
    } catch (error) {
      this.logger.warn(`Wappalyzer detection failed for ${url.origin}: ${error instanceof Error ? error.message : String(error)}`);
      // Never turn a failed scan into an empty successful inventory.
      throw error;
    } finally {
      if (timer) clearTimeout(timer);
      await context?.close();
    }
  }

  iconPath(icon: string): string | null {
    if (!/^[a-z0-9._-]+$/i.test(icon)) return null;
    const root = findWappalyzerExtension();
    const candidates = [
      join(root, 'images', 'icons', icon),
      join(root, 'images', 'icons', 'converted', icon.replace(/\.svg$/i, '.png')),
    ];
    return candidates.find((candidate) => existsSync(candidate)) || null;
  }

  iconPathForName(name: string): string | null {
    const root = findWappalyzerExtension();
    const wanted = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const dirs = [join(root, 'images', 'icons'), join(root, 'images', 'icons', 'converted')];
    for (const directory of dirs) {
      if (!existsSync(directory)) continue;
      for (const file of readdirSync(directory)) {
        if (file.toLowerCase().replace(/[^a-z0-9]+/g, '').replace(/png$/, '').replace(/svg$/, '') === wanted) return join(directory, file);
      }
    }
    return null;
  }

  private async scan(context: BrowserContext, url: string, timeout: number, settleMs: number): Promise<WappalyzerTechnology[]> {
    const isExtensionWorker = (worker: Worker) => worker.url().startsWith('chrome-extension://');
    const worker = context.serviceWorkers().find(isExtensionWorker)
      ?? await context.waitForEvent('serviceworker', { predicate: isExtensionWorker, timeout });
    // Wappalyzer 6.x exposes Driver in the background worker's lexical scope.
    // Wait for its signature database before visiting the target. Disable telemetry
    // in this temporary profile without touching the user's installed extension.
    await worker.evaluate(`(async () => {
      if (typeof Driver === 'undefined' || typeof Driver.getDetections !== 'function') {
        throw new Error('Unsupported Wappalyzer extension: expected MV3 Wappalyzer 6.x Driver');
      }
      await initPromise;
      await chrome.storage.local.set({ tracking: false });
    })()`);
    const page = context.pages()[0] ?? await context.newPage();
    await page.bringToFront();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout });
    // The extension does an initial DOM/JS pass and a delayed pass ~5 seconds later.
    await page.waitForTimeout(settleMs);
    let previous = '';
    let stableSince = Date.now();
    while (true) {
      const state = await worker.evaluate<{ detections: WappalyzerTechnology[]; scanComplete: boolean }>(
        `(async () => {
          const result = await Driver.getDetections(true);
          if (!result || !Array.isArray(result.detections) || typeof result.scanComplete !== 'boolean') {
            throw new Error('Unsupported Wappalyzer detection response');
          }
          return result;
        })()`,
      );
      const fingerprint = JSON.stringify(state.detections);
      if (fingerprint !== previous) {
        previous = fingerprint;
        stableSince = Date.now();
      }
      if (state.scanComplete && Date.now() - stableSince >= 2_000) return state.detections;
      await page.waitForTimeout(500);
    }
  }
}

function envMilliseconds(name: string, fallback: number, min: number, max: number): number {
  const value = Number(process.env[name] ?? fallback);
  return Number.isFinite(value) ? Math.min(Math.max(value, min), max) : fallback;
}

/** Prefer an explicit unpacked extension; auto-discover installed Chrome profiles. */
export function findWappalyzerExtension(): string {
  if (process.env.WAPPALYZER_EXTENSION_PATH) {
    const path = resolve(process.env.WAPPALYZER_EXTENSION_PATH);
    if (!existsSync(join(path, 'manifest.json'))) throw new Error('WAPPALYZER_EXTENSION_PATH must contain manifest.json');
    return path;
  }
  const root = process.platform === 'win32'
    ? join(process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'), 'Google', 'Chrome', 'User Data')
    : process.platform === 'darwin'
      ? join(homedir(), 'Library', 'Application Support', 'Google', 'Chrome')
      : join(homedir(), '.config', 'google-chrome');
  if (existsSync(root)) {
    for (const profile of readdirSync(root, { withFileTypes: true })) {
      if (!profile.isDirectory()) continue;
      const extensions = join(root, profile.name, 'Extensions', EXTENSION_ID);
      if (!existsSync(extensions)) continue;
      const versions = readdirSync(extensions).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
      for (const version of versions) {
        const path = join(extensions, version);
        if (existsSync(join(path, 'manifest.json'))) return path;
      }
    }
  }
  throw new Error('Wappalyzer extension not found. Install it in Chrome or set WAPPALYZER_EXTENSION_PATH to its unpacked directory.');
}

export { TECH_DETECTOR };
