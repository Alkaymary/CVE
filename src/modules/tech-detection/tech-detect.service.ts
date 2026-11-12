import { Injectable, Logger } from '@nestjs/common';
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { delimiter, join, resolve } from 'node:path';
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

export interface FingerprintSnapshot {
  headers: Record<string, string | undefined>;
  html: string;
  scripts?: string[];
  links?: string[];
  generator?: string;
}

/**
 * Version carried by a library's own asset path.
 *
 * The same library arrives under several path conventions:
 *   bootstrap@4.3.1/dist/css/bootstrap.min.css   (npm/CDN form)
 *   bootstrap/4.3.1/css/bootstrap.min.css        (versioned directory)
 *   bootstrap-4.3.1.min.css                      (bundled file)
 *
 * Only an explicit version segment counts. A bare `bootstrap.min.css` says
 * nothing about the version, so it must stay null and keep its findings
 * `possible`: without this, qi.iq shipped `bootstrap@4.3.1` and CVEM still
 * recorded a version-less Bootstrap whose seven findings could never be
 * confirmed (ADR-0021).
 */
function versionFromAssetPath(markup: string, name: string): string | null {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`${escaped}[@/_.-]v?(\\d+(?:\\.\\d+)+)`, 'i').exec(markup);
  return match ? match[1] : null;
}

/**
 * Built-in header/HTML fingerprint detector used when the Wappalyzer extension
 * is not installed (the Docker image does not ship it). Header-derived hits are
 * certain; markup-derived hits are tentative. CPE identities reuse the same
 * mapping as the extension path.
 */
export function collectFingerprintTechnologies(snapshot: FingerprintSnapshot): WappalyzerTechnology[] {
  const found = new Map<string, WappalyzerTechnology>();
  const add = (tech: WappalyzerTechnology) => {
    const key = tech.slug || tech.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const existing = found.get(key);
    if (!existing) { found.set(key, { ...tech, slug: key }); return; }
    if (!existing.version && tech.version) existing.version = tech.version;
    if ((tech.confidence ?? 0) > (existing.confidence ?? 0)) existing.confidence = tech.confidence;
  };
  const headers = Object.fromEntries(
    Object.entries(snapshot.headers || {}).map(([key, value]) => [key.toLowerCase(), String(value ?? '')]),
  );
  const html = snapshot.html || '';
  const scripts = (snapshot.scripts || []).join(' ');
  const links = (snapshot.links || []).join(' ');
  const generator = (snapshot.generator || '').trim()
    || /<meta[^>]+name=["']generator["'][^>]*content=["']([^"']*)["']/i.exec(html)?.[1]
    || /<meta[^>]+content=["']([^"']*)["'][^>]*name=["']generator["']/i.exec(html)?.[1]
    || '';
  const markup = `${html} ${scripts} ${links}`;

  const server = headers.server || '';
  const nginx = /nginx(?:\/([\d.]+))?/i.exec(server);
  if (nginx) add({ name: 'Nginx', slug: 'nginx', version: nginx[1] ?? null, confidence: 100 });
  const apache = /apache(?:\/([\d.]+))?/i.exec(server);
  if (apache) add({ name: 'Apache HTTP Server', slug: 'apache-http-server', version: apache[1] ?? null, confidence: 100 });
  if (/microsoft-iis|iis\//i.test(server)) add({ name: 'Microsoft IIS', slug: 'microsoft-iis', confidence: 100 });
  if (/cloudflare/i.test(server) || /cf-ray/i.test(Object.keys(headers).join(','))) add({ name: 'Cloudflare', slug: 'cloudflare', confidence: 100 });
  if (/tomcat/i.test(server)) add({ name: 'Apache Tomcat', slug: 'apache-tomcat', confidence: 100 });

  const powered = headers['x-powered-by'] || '';
  const php = /php\/([\d.]+)/i.exec(powered);
  if (php) add({ name: 'PHP', slug: 'php', version: php[1] ?? null, confidence: 100 });
  if (/asp\.net/i.test(powered) || headers['x-aspnet-version']) {
    add({ name: 'ASP.NET', slug: 'asp-net-core', version: headers['x-aspnet-version'] || null, confidence: 100 });
  }
  const express = /express/i.exec(powered);
  if (express) add({ name: 'Express', slug: 'express', version: null, confidence: 100 });
  if (/next\.js/i.test(powered)) add({ name: 'Next.js', slug: 'next-js', confidence: 100 });
  if (/servlet/i.test(powered) || /jsessionid/i.test(headers['set-cookie'] || '')) {
    add({ name: 'Java', slug: 'java', confidence: 100 });
  }
  if (/laravel_session/i.test(headers['set-cookie'] || '')) add({ name: 'Laravel', slug: 'laravel', confidence: 100 });
  if (/phpsessid/i.test(headers['set-cookie'] || '') && !php) add({ name: 'PHP', slug: 'php', confidence: 100 });

  if (generator) {
    const wordpress = /wordpress\s*([\d.]+)?/i.exec(generator);
    if (wordpress) add({ name: 'WordPress', slug: 'wordpress', version: wordpress[1] ?? null, confidence: 100 });
    const joomla = /joomla!?\s*([\d.]+)?/i.exec(generator);
    if (joomla) add({ name: 'Joomla', slug: 'joomla', version: joomla[1] ?? null, confidence: 100 });
    const drupal = /drupal\s*([\d.]+)?/i.exec(generator);
    if (drupal) add({ name: 'Drupal', slug: 'drupal', version: drupal[1] ?? null, confidence: 100 });
    if (/ghost\s*([\d.]+)?/i.test(generator)) add({ name: 'Ghost', slug: 'ghost', confidence: 100 });
    if (/shopify/i.test(generator)) add({ name: 'Shopify', slug: 'shopify', confidence: 100 });
    if (/wix/i.test(generator)) add({ name: 'Wix', slug: 'wix', confidence: 100 });
  }

  if (/wp-content|wp-includes/i.test(markup)) add({ name: 'WordPress', slug: 'wordpress', confidence: 50 });
  if (/woocommerce/i.test(markup)) add({ name: 'WooCommerce', slug: 'woocommerce', confidence: 50 });
  if (/elementor/i.test(markup)) add({ name: 'Elementor', slug: 'elementor', confidence: 50 });
  if (/__NEXT_DATA__|\/_next\//i.test(markup)) add({ name: 'Next.js', slug: 'next-js', confidence: 100 });
  if (/__NUXT__|\/_nuxt\//i.test(markup)) add({ name: 'Nuxt.js', slug: 'nuxt-js', confidence: 100 });
  if (/data-reactroot|react(?:\.production)?(?:\.min)?\.js|\/_next\/static/i.test(markup)) {
    add({ name: 'React', slug: 'react', confidence: 50 });
  }
  if (/vue(?:\.min)?\.js|data-v-[0-9a-f]{4,}/i.test(markup)) add({ name: 'Vue.js', slug: 'vue-js', confidence: 50 });
  if (/angular(?:\.min)?\.js|ng-version/i.test(markup)) add({ name: 'Angular', slug: 'angular', confidence: 50 });
  const jquery = /jquery[.-]?([\d.]+)?(?:\.min)?\.js/i.exec(markup);
  if (jquery) add({ name: 'jQuery', slug: 'jquery', version: versionFromAssetPath(markup, 'jquery'), confidence: 50 });
  const bootstrap = /bootstrap[.-]?([\d.]+)?(?:\.min)?\.(?:css|js)/i.exec(markup);
  if (bootstrap) add({ name: 'Bootstrap', slug: 'bootstrap', version: versionFromAssetPath(markup, 'bootstrap'), confidence: 50 });
  if (/cdn\.shopify\.com/i.test(markup)) add({ name: 'Shopify', slug: 'shopify', confidence: 50 });
  if (/magento|mage\/cookies/i.test(markup)) add({ name: 'Magento', slug: 'magento', confidence: 50 });
  if (/prestashop/i.test(markup)) add({ name: 'PrestaShop', slug: 'prestashop', confidence: 50 });
  if (/opencart/i.test(markup)) add({ name: 'OpenCart', slug: 'opencart', confidence: 50 });
  if (/components\/com_/i.test(markup)) add({ name: 'Joomla', slug: 'joomla', confidence: 50 });
  if (/sites\/(?:all|default)\//i.test(markup)) add({ name: 'Drupal', slug: 'drupal', confidence: 50 });
  if (/googletagmanager\.com|google-analytics\.com|\bgtag\(/i.test(markup)) {
    add({ name: 'Google Analytics', slug: 'google-analytics', confidence: 50 });
  }

  return [...found.values()];
}

/**
 * Parse `httpx -tech-detect -json` output. Entries look like "Nginx:1.28.3";
 * the `webserver` field may use "nginx/1.28.3". Duplicates collapse by slug.
 */
export function parseHttpxOutput(stdout: string): WappalyzerTechnology[] {
  const found = new Map<string, WappalyzerTechnology>();
  const add = (raw: string) => {
    const text = raw.trim().replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (!text) return;
    let name = text;
    let version: string | null = null;
    const slash = /^(.+?)\/([\d][\w.-]*)$/.exec(text);
    const colon = /^(.+?):\s*([\d][\w.-]*)$/.exec(text);
    if (slash) { name = slash[1]; version = slash[2]; }
    else if (colon) { name = colon[1]; version = colon[2]; }
    name = name.trim();
    if (!name) return;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const existing = found.get(slug);
    if (existing) {
      if (!existing.version && version) existing.version = version;
      return;
    }
    found.set(slug, { name, slug, version, confidence: 100 });
  };
  for (const line of stdout.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('{')) continue;
    let row: { tech?: unknown; webserver?: unknown };
    try { row = JSON.parse(trimmed) as typeof row; } catch { continue; }
    if (Array.isArray(row.tech)) for (const entry of row.tech) add(String(entry));
    if (typeof row.webserver === 'string') add(row.webserver);
  }
  return [...found.values()];
}

/** Locate the httpx binary: explicit path, common install locations, then PATH. */
export function findHttpxBinary(): string | null {
  const configured = (process.env.HTTPX_PATH || '').trim();
  if (configured) return existsSync(configured) ? configured : null;
  if (process.platform !== 'win32') {
    for (const candidate of ['/usr/local/bin/httpx', '/usr/bin/httpx']) {
      if (existsSync(candidate)) return candidate;
    }
  }
  for (const directory of (process.env.PATH || '').split(delimiter)) {
    if (!directory) continue;
    const names = process.platform === 'win32' ? ['httpx.exe', 'httpx.cmd', 'httpx.bat'] : ['httpx'];
    for (const name of names) {
      const candidate = join(directory, name);
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

/** Merge engine results by CPE identity, keeping the best version/confidence/icon. */
export function mergeDetectedTechs(...lists: DetectedTech[][]): DetectedTech[] {
  const merged = new Map<string, DetectedTech>();
  for (const tech of lists.flat()) {
    const key = `${tech.vendor || tech.name.toLowerCase()}:${tech.product || tech.name.toLowerCase()}`;
    const existing = merged.get(key);
    if (!existing) {
      merged.set(key, { ...tech });
      continue;
    }
    if (!existing.version && tech.version) existing.version = tech.version;
    if (tech.confidence === 'certain' && existing.confidence !== 'certain') existing.confidence = 'certain';
    if (!existing.icon && tech.icon) existing.icon = tech.icon;
  }
  return [...merged.values()];
}

/** Detect with the actual Wappalyzer MV3 extension in an isolated headless profile. */
@Injectable()
export class TechDetectService implements TechDetector {
  private readonly logger = new Logger(TechDetectService.name);

  /** The chain always has the fingerprint fallback. */
  isAvailable(): boolean {
    return true;
  }

  async detect(rawUrl: string): Promise<DetectedTech[]> {
    const trimmed = rawUrl.trim();
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
      throw new Error('Technology detection requires an HTTP(S) URL without credentials');
    }
    const timeout = envMilliseconds('TECH_DETECTION_TIMEOUT_MS', 45_000, 10_000, 180_000);
    const settleMs = envMilliseconds('TECH_DETECTION_SETTLE_MS', 8_000, 6_000, 30_000);

    // Run every configured engine concurrently, then merge their inventories.
    const engines: Promise<DetectedTech[]>[] = [];
    if (hasWappalyzerExtension()) {
      engines.push(this.detectWithWappalyzer(url.href, timeout, settleMs));
    }
    const httpx = findHttpxBinary();
    if (httpx) {
      engines.push(this.detectWithHttpx(url.href, timeout, httpx));
    }
    const settled = await Promise.allSettled(engines);
    const merged = mergeDetectedTechs(
      ...settled
        .filter((result): result is PromiseFulfilledResult<DetectedTech[]> => result.status === 'fulfilled')
        .map((result) => result.value),
    );
    if (merged.length) return merged;

    // Both engines empty or failed: the browserless fingerprint pass is the last word.
    try {
      return await this.detectWithFingerprints(url.href, timeout, settleMs);
    } catch (fingerprintError) {
      const engineFailure = settled.find((result): result is PromiseRejectedResult => result.status === 'rejected');
      throw engineFailure?.reason ?? fingerprintError;
    }
  }

  private async detectWithWappalyzer(url: string, timeout: number, settleMs: number): Promise<DetectedTech[]> {
    const extensionPath = findWappalyzerExtension();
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
      const scan = this.scan(context, url, timeout, settleMs);
      const technologies = await Promise.race([
        scan,
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error(`Wappalyzer scan timed out after ${timeout}ms`)), timeout);
        }),
      ]);
      return mapWappalyzerTechnologies(technologies);
    } catch (error) {
      this.logger.warn(`Wappalyzer detection failed for ${new URL(url).origin}: ${error instanceof Error ? error.message : String(error)}`);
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

  private async detectWithHttpx(url: string, timeout: number, binary: string): Promise<DetectedTech[]> {
    const seconds = Math.min(30, Math.max(5, Math.ceil(timeout / 1000)));
    const stdout = await this.runHttpx(binary, [
      '-u', url,
      '-tech-detect',
      '-json',
      '-silent',
      '-no-color',
      '-disable-update-check',
      '-timeout', String(seconds),
      '-retries', '1',
    ], timeout + 5_000);
    return mapWappalyzerTechnologies(parseHttpxOutput(stdout));
  }

  /** httpx reads stdin when it is a pipe; close it so the process runs to completion. */
  private runHttpx(binary: string, args: string[], timeout: number): Promise<string> {
    return new Promise<string>((resolvePromise, rejectPromise) => {
      const child = spawn(binary, args, { stdio: ['ignore', 'pipe', 'pipe'] });
      let stdout = '';
      let stderr = '';
      let settled = false;
      const finish = (error: Error | null, output?: string) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (error) rejectPromise(error);
        else resolvePromise(output ?? '');
      };
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        finish(new Error(`httpx timed out after ${timeout}ms`));
      }, timeout);
      child.stdout.on('data', (chunk: Buffer) => {
        stdout += chunk.toString('utf8');
        if (stdout.length > 5 * 1024 * 1024) {
          child.kill('SIGKILL');
          finish(new Error('httpx output exceeded 5 MB'));
        }
      });
      child.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString('utf8'); });
      child.on('error', (error) => finish(error));
      child.on('close', (code) => {
        if (code === 0 || stdout.trim()) finish(null, stdout);
        else finish(new Error(stderr.trim() || `httpx exited with code ${code ?? 'unknown'}`));
      });
    });
  }

  private async detectWithFingerprints(url: string, timeout: number, settleMs: number): Promise<DetectedTech[]> {
    let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
    try {
      browser = await chromium.launch({
        channel: 'chromium',
        executablePath: process.env.CHROME_PATH || undefined,
        headless: true,
        timeout,
      });
      const page = await browser.newPage();
      const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout });
      await page.waitForTimeout(Math.min(settleMs, 3_000));
      const snapshot = await page.evaluate<{
        html: string;
        scripts: string[];
        links: string[];
        generator: string;
      }>(`(() => {
        const generator = document.querySelector('meta[name="generator"]')?.getAttribute('content') || '';
        return {
          html: document.documentElement.outerHTML.slice(0, 400000),
          scripts: Array.from(document.scripts).map((script) => script.src).filter(Boolean),
          links: Array.from(document.querySelectorAll('link[href]')).map((link) => link.href),
          generator,
        };
      })()`);
      const headers = response ? response.headers() : {};
      return mapWappalyzerTechnologies(collectFingerprintTechnologies({ headers, ...snapshot }));
    } catch (error) {
      this.logger.warn(`Fingerprint detection failed for ${new URL(url).origin}: ${error instanceof Error ? error.message : String(error)}`);
      // Never turn a failed scan into an empty successful inventory.
      throw error;
    } finally {
      await browser?.close();
    }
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

/** Whether the Wappalyzer extension can be located, without throwing. */
export function hasWappalyzerExtension(): boolean {
  try {
    findWappalyzerExtension();
    return true;
  } catch {
    return false;
  }
}

export { TECH_DETECTOR };
