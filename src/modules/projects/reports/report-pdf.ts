import { ServiceUnavailableException } from '@nestjs/common';
import { existsSync } from 'node:fs';
import { renderReportHtml } from './report-html';
import { ReportDocument } from './report-types';

/**
 * The slice of Playwright's API this file uses. Declared locally so the report
 * pipeline does not depend on the optional dependency's types being resolvable
 * at build time; `playwright-core` is required lazily for the same reason.
 */
interface PrintPage {
  setContent(html: string, options: { waitUntil: 'load' }): Promise<void>;
  evaluate<T>(pageFunction: () => T | Promise<T>): Promise<T>;
  pdf(options: {
    format: string;
    printBackground: boolean;
    displayHeaderFooter: boolean;
    headerTemplate: string;
    footerTemplate: string;
    margin: { top: string; bottom: string; left: string; right: string };
    preferCSSPageSize?: boolean;
  }): Promise<Buffer>;
  close(): Promise<void>;
}

interface PrintBrowser {
  newPage(): Promise<PrintPage>;
  close(): Promise<void>;
}

interface ChromiumLauncher {
  launch(options: { executablePath: string; headless: boolean; args: string[] }): Promise<PrintBrowser>;
}

/** Where a packaged Chromium normally lives, per platform we actually deploy on. */
function findChrome(): string | null {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter((candidate): candidate is string => Boolean(candidate));
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

/**
 * Prints the document to A4 PDF with a running footer.
 *
 * The footer is the only place a page number appears: Chromium cannot resolve
 * a cross-page counter inside the body, so the contents page lists numbered
 * sections rather than pretending to know their pages. `font-variant-numeric`
 * keeps the counter from shifting the layout as it grows.
 */
export async function renderReportPdf(document: ReportDocument): Promise<Buffer> {
  const executablePath = findChrome();
  if (!executablePath) {
    throw new ServiceUnavailableException(
      'No Chromium binary is available to render the PDF. Set CHROME_PATH or install Chrome/Chromium.',
    );
  }

  const html = renderReportHtml(document);
  const footer = escapeMarkup(`${document.meta.classification} | ${document.meta.id}`);
  const rtl = document.meta.lang === 'ar';
  const fontStack = "'Noto Sans Arabic', 'Liberation Sans', Arial, sans-serif";
  // The running header is the department identity: its mark and name, with the
  // project and document id on the other side. Chromium prints a header template
  // on every page, which a body element cannot do. The gradient rule is printed
  // here rather than in the body because a body element starts below the page
  // margin, and the rule has to sit at the paper edge.
  const logo = /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(document.meta.department.logoDataUrl ?? '')
    ? document.meta.department.logoDataUrl
    : null;
  const header = `<div style="width:100%;direction:${rtl ? 'rtl' : 'ltr'};-webkit-print-color-adjust:exact;print-color-adjust:exact;">
    <div style="height:3mm;background:linear-gradient(90deg,#1D4ED8,#60A5FA);"></div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:2.5mm 16mm 0;font-family:${fontStack};font-size:7pt;color:#5B6780;">
      <span style="display:flex;align-items:center;gap:5pt;">
        ${logo ? `<img src="${logo}" style="height:12px;width:auto;">` : ''}
        <b style="color:#14213D;font-weight:700;letter-spacing:.04em;">${escapeMarkup(document.meta.department.name)}</b>
      </span>
      <span style="letter-spacing:.06em;text-transform:uppercase;">${escapeMarkup(document.meta.project.name)} &middot; ${escapeMarkup(document.meta.id)}</span>
    </div>
  </div>`;

  // Required lazily: the module is optional at runtime and importing it eagerly
  // would break every deployment that never produces a report.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { chromium } = require('playwright-core') as { chromium: ChromiumLauncher };

  let browser: PrintBrowser | null = null;
  try {
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
    });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    // A PDF printed before the Arabic face is ready would embed tofu, so wait for
    // the font set rather than a fixed delay. `document` is resolved inside the
    // browser context, which is why it is reached through globalThis.
    await page.evaluate(() => new Promise<boolean>((resolve) => {
      const fonts = (globalThis as {
        document?: { fonts?: { ready?: Promise<unknown> } };
      }).document?.fonts;
      if (!fonts?.ready) {
        resolve(true);
        return;
      }
      void fonts.ready.then(() => resolve(true));
    }));

    const buffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: header,
      footerTemplate: `<div style="width:100%;padding:0 16mm;font-size:7pt;color:#5B6780;font-family:${fontStack};direction:${rtl ? 'rtl' : 'ltr'};">
        <div style="border-top:0.6pt solid #E3E8F0;padding-top:2mm;display:flex;justify-content:space-between;">
          <span style="letter-spacing:.05em;text-transform:uppercase;">${footer}</span>
          <span style="font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate;" dir="ltr"><span class="pageNumber"></span> / <span class="totalPages"></span></span>
        </div>
      </div>`,
      margin: { top: '24mm', bottom: '16mm', left: '16mm', right: '16mm' },
      preferCSSPageSize: false,
    });
    return Buffer.from(buffer);
  } finally {
    if (browser) {
      // A leaked Chromium per report would exhaust the container's process limit.
      await browser.close().catch(() => undefined);
    }
  }
}

/** Escapes text placed inside the footer template's HTML. */
function escapeMarkup(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
