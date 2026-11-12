import { reportMoment, reportRange } from './report-format';
import { ReportBlock, ReportDocument, ReportFact, ReportSection, ReportStat } from './report-types';

/**
 * Print HTML for the PDF renderer.
 *
 * The stylesheet is deliberately self-contained: the report is printed by
 * Chromium with no access to the application's CSS variables, so a stray token
 * reference here would silently fall back to a browser default and print an
 * unstyled document. Physical units (mm, pt) are used because the target is
 * paper, not a viewport.
 *
 * The visual language follows the issued report design: a navy gradient cover
 * with a ring motif and a four-figure strip, numbered section headings with a
 * rule, figure cards, and ruled tables. One deliberate departure: emphasis is
 * carried by a full hairline border and a tinted surface rather than a coloured
 * bar on one side, which the house rules forbid.
 */
export function renderReportHtml(document: ReportDocument): string {
  const meta = document.meta;
  const rtl = meta.lang === 'ar';
  const lang = rtl ? 'ar' : 'en';
  const title = escapeHtml(meta.title);

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${rtl ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
  /* Margins are set on the PDF call, not here, so the running header and footer
     keep a reserved band and the two renderers cannot disagree about the text
     width. */
  @page { size: A4; }
  * { box-sizing: border-box; }
  :root {
    --ink: #14213d;
    --mut: #5b6780;
    --line: #e3e8f0;
    --bg: #f5f7fb;
    --acc: #1d4ed8;
    --navy: #0b1b3a;
    --hot: #b42318;
  }
  html, body { margin: 0; padding: 0; background: #ffffff; }
  body {
    font-family: "Noto Sans Arabic", "Liberation Sans", Inter, "Segoe UI", Arial, sans-serif;
    font-size: 9.4pt;
    line-height: 1.5;
    color: var(--ink);
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  h1, h2, h3 { margin: 0; font-weight: 700; }
  p { margin: 0 0 5pt; }

  .page { page-break-after: always; break-after: page; }
  .page:last-child { page-break-after: auto; break-after: auto; }

  .muted { color: var(--mut); }
  .small { font-size: 8.5pt; }

  /* ------------------------------- Cover -------------------------------- */
  .cover { page-break-after: always; }
  .cover-panel {
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-height: 250mm;
    padding: 14mm;
    border-radius: 5mm;
    color: #ffffff;
    background: radial-gradient(120% 70% at 100% 0%, #17306b 0%, #0b1b3a 55%);
  }
  .cover-deco { position: absolute; right: -34mm; top: 52mm; width: 150mm; height: 150mm; }
  .cover-deco i {
    position: absolute;
    inset: 0;
    border: 1.2pt solid rgba(147, 197, 253, 0.22);
    border-radius: 50%;
  }
  .cover-deco i:nth-child(2) { inset: 18mm; border-color: rgba(147, 197, 253, 0.16); }
  .cover-deco i:nth-child(3) {
    inset: 38mm;
    border-color: rgba(147, 197, 253, 0.1);
    background: rgba(59, 130, 246, 0.06);
  }
  .cover-top { position: relative; display: flex; justify-content: space-between; align-items: center; gap: 8pt; }
  .brand { display: flex; align-items: center; gap: 2.5mm; }
  .brand img {
    height: 9mm;
    width: auto;
    max-width: 26mm;
    object-fit: contain;
    background: #ffffff;
    padding: 1mm;
    border-radius: 1.5mm;
  }
  .brand span {
    font-size: 9pt;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .cover-id { font-size: 8pt; letter-spacing: 0.14em; color: rgba(255, 255, 255, 0.7); }
  .cover-main { position: relative; margin-top: 38mm; }
  .cover-main::before {
    content: "";
    display: block;
    width: 14mm;
    height: 2.5pt;
    background: #3b82f6;
    margin-bottom: 6mm;
  }
  .cover-eyebrow {
    font-size: 9pt;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #93c5fd;
  }
  .cover-title {
    font-size: 38pt;
    line-height: 1.04;
    letter-spacing: -0.02em;
    max-width: 130mm;
    margin: 4mm 0 5mm;
  }
  .cover-project { font-size: 13pt; font-weight: 600; }
  .cover-lede { font-size: 9.5pt; color: #b7c4dd; margin-top: 2mm; max-width: 120mm; }
  /* A Latin project name is isolated left-to-right so its punctuation stays in
     place, but it still belongs to the right side of an Arabic page. */
  html[dir="rtl"] .cover-project,
  html[dir="rtl"] .cover-lede { text-align: right; }
  .cover-kpis {
    position: relative;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4mm;
    margin-top: 24mm;
  }
  .cover-kpi {
    border: 0.6pt solid rgba(147, 197, 253, 0.28);
    border-radius: 2mm;
    padding: 3.5mm 4mm;
    background: rgba(255, 255, 255, 0.03);
  }
  .cover-kpi .lbl {
    display: block;
    font-size: 7pt;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #b7c4dd;
  }
  .cover-kpi b { display: block; font-size: 21pt; line-height: 1.15; margin-top: 1mm; }
  .cover-kpi b small { font-size: 9pt; font-weight: 500; color: #b7c4dd; }
  .cover-kpi.hot { border-color: rgba(248, 113, 113, 0.5); }
  .cover-kpi.hot b { color: #fca5a5; }
  .cover-meta {
    position: relative;
    margin-top: auto;
    padding-top: 5mm;
    border-top: 0.6pt solid #2a3c61;
    display: grid;
    grid-template-columns: 1.15fr 1.75fr 1.1fr 1fr;
    gap: 4mm 5mm;
  }
  .cover-meta span {
    display: block;
    font-size: 6.5pt;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: #8fa2c4;
  }
  .cover-meta b { display: block; font-size: 7.4pt; font-weight: 600; }

  /* --------------------------- Section heads ----------------------------- */
  .body-page { padding-top: 2mm; }
  .sh {
    display: flex;
    align-items: baseline;
    gap: 3mm;
    margin: 8mm 0 4mm;
    padding-bottom: 2.5mm;
    border-bottom: 0.8pt solid var(--line);
  }
  .sh:first-child { margin-top: 2mm; }
  .sh .n {
    flex: 0 0 auto;
    font-size: 8pt;
    font-weight: 700;
    color: #ffffff;
    background: var(--acc);
    border-radius: 1.2mm;
    padding: 1pt 6pt;
  }
  .sh .n:empty { display: none; }
  .sh h2 { font-size: 15pt; letter-spacing: -0.01em; }
  .ct2 { font-size: 10.5pt; font-weight: 700; margin: 4mm 0 2.5mm; }

  /* ------------------------------ Figures ------------------------------- */
  .kpis {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 3.5mm;
    margin: 3mm 0 5mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .kpi {
    border: 0.6pt solid var(--line);
    border-radius: 2mm;
    padding: 3.5mm 4mm 3mm;
    background: var(--bg);
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .kpi .lbl {
    display: block;
    font-size: 7.4pt;
    font-weight: 600;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--mut);
  }
  .kpi b {
    display: block;
    font-size: 19pt;
    line-height: 1.15;
    letter-spacing: -0.02em;
    margin-top: 1mm;
    font-variant-numeric: tabular-nums;
  }
  .kpi b small { font-size: 9pt; font-weight: 500; color: var(--mut); }
  .kpi i {
    display: block;
    margin-top: 1.5mm;
    font-style: normal;
    font-size: 7.4pt;
    color: var(--mut);
  }
  .kpi.hot { background: #fff4f2; border-color: #f6cfc8; }
  .kpi.hot b { color: var(--hot); }
  .kpi.accent { background: #eef3ff; border-color: #c9d8fb; }
  .kpi.accent b { color: var(--acc); }

  /* ------------------------------- Facts -------------------------------- */
  .meta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3mm 6mm;
    margin: 4mm 0 5mm;
    padding: 4mm;
    background: var(--bg);
    border: 0.6pt solid var(--line);
    border-radius: 2mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .meta span {
    display: block;
    font-size: 6.8pt;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--mut);
  }
  .meta b { font-size: 9pt; font-weight: 600; }

  /* ------------------------------- Tables ------------------------------- */
  table.t { width: 100%; border-collapse: collapse; font-size: 8.4pt; margin: 2mm 0 5mm; }
  .t thead { display: table-header-group; }
  .t th {
    text-align: start;
    font-size: 6.9pt;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--mut);
    font-weight: 600;
    padding: 2mm 2.2mm;
    border-bottom: 1.2pt solid var(--ink);
    word-break: normal;
    overflow-wrap: normal;
  }
  .t td {
    padding: 2.2mm 2.2mm;
    border-bottom: 0.6pt solid var(--line);
    vertical-align: middle;
    word-break: break-word;
  }
  .t tbody tr:nth-child(even) { background: #fafbfd; }
  .t tr { page-break-inside: avoid; break-inside: avoid; }
  .t--wide { font-size: 7.4pt; }
  .t--wide th { font-size: 6.4pt; padding: 1.6mm 1.8mm; }
  .t--wide td { padding: 1.6mm 1.8mm; }
  .t .mono { font-family: "DejaVu Sans Mono", monospace; }
  .ltr-cell {
    direction: ltr;
    unicode-bidi: isolate;
    text-align: left;
    font-variant-numeric: tabular-nums;
  }
  /* A flagged row states its gap in words; the band and the red text make it
     findable at a glance without removing the wording. */
  tr.row-flagged td {
    background: #fdecec;
    color: #b91c1c;
    font-weight: 700;
  }

  /* ------------------------------- Lists -------------------------------- */
  ul.lst { list-style: none; margin: 2mm 0 5mm; padding: 0; display: grid; gap: 1.6mm; }
  ul.lst li { position: relative; padding-inline-start: 4mm; }
  ul.lst li::before {
    content: "";
    position: absolute;
    inset-inline-start: 0;
    top: 0.55em;
    width: 1.6mm;
    height: 1.6mm;
    border-radius: 50%;
    background: var(--acc);
  }
  .empty { color: var(--mut); }

  /* ------------------------------ Callouts ------------------------------ */
  .callout {
    border: 0.7pt solid var(--line);
    border-radius: 2mm;
    padding: 4mm 4.5mm;
    margin: 0 0 5mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .callout-title { font-weight: 700; margin-bottom: 2pt; }
  .callout-detail { font-size: 8.8pt; color: #33415c; }
  .callout-critical { background: #fdecec; border-color: #f0b4b4; }
  .callout-warning { background: #fffbeb; border-color: #f5e1a4; }
  .callout-info { background: #eef3ff; border-color: #c9d8fb; }

  /* --------------------------- Declaration ------------------------------ */
  .declaration-body { color: #33415c; text-align: justify; margin-bottom: 5mm; max-width: 168mm; }
  .sign { display: grid; grid-template-columns: 1fr 1fr; gap: 12mm; margin-top: 8mm; }
  .sign div { border-top: 0.8pt solid var(--ink); padding-top: 2mm; min-height: 24mm; }
  .sign span {
    display: block;
    font-size: 6.8pt;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--mut);
  }
  .sign b { display: block; font-size: 9.5pt; }
  .sign u { display: block; height: 9mm; }
  .sign .ns { color: #98a2b3; font-weight: 400; }

  /* ----------------------------- Contents ------------------------------- */
  /* The section number is printed in the item text, so the list must not add a
     second one of its own. Page numbers are omitted: Chromium resolves the page
     counter only in the printed footer, so a number here would be a guess. */
  .contents ol { margin: 0; padding: 0; list-style: none; }
  .contents li {
    display: flex;
    align-items: baseline;
    gap: 3mm;
    padding: 2.2mm 0;
    border-bottom: 0.5pt solid var(--line);
    font-size: 10pt;
  }
  .contents li span {
    font-weight: 700;
    color: var(--acc);
    font-variant-numeric: tabular-nums;
    min-width: 7mm;
  }
  .contents li b { font-weight: 600; }

  /* ------------------------------ Blocks -------------------------------- */
  section { page-break-inside: auto; }
  .section + .section { page-break-before: always; break-before: page; }
  /* One record per page: the break belongs to the block that follows it, so a
     short record still starts at the top of its own page. */
  .page-break {
    height: 0;
    margin: 0;
    border: 0;
    page-break-before: always;
    break-before: page;
  }
  .report-image { margin: 0 0 4mm; page-break-inside: avoid; break-inside: avoid; }
  .report-image img { display: block; max-width: 100%; max-height: 26mm; object-fit: contain; }
  .report-image figcaption { margin-top: 2pt; color: var(--mut); font-size: 8pt; }
</style>
</head>
<body>
${coverPage(document)}
${declarationPage(document)}
${contentsPage(document)}
${document.sections.map((section) => sectionHtml(section, rtl)).join('\n')}
</body>
</html>`;
}

/** The four figures the cover carries: the explicit set, or the first grid. */
function coverStats(document: ReportDocument): ReportStat[] {
  if (document.meta.coverStats?.length) return document.meta.coverStats.slice(0, 4);
  for (const section of document.sections) {
    const stats = section.blocks.find((block): block is Extract<ReportBlock, { type: 'stats' }> => block.type === 'stats');
    if (stats?.items.length) return stats.items.slice(0, 4);
  }
  return [];
}

function coverPage(document: ReportDocument): string {
  const meta = document.meta;
  const logo = imageSource(meta.department.logoDataUrl);
  const stats = coverStats(document);
  const description = meta.project.description
    ? `<p class="cover-lede" dir="auto">${escapeHtml(meta.project.description)}</p>`
    : '';
  const kpis = stats.length
    ? `<div class="cover-kpis">${stats.map((stat) => `<div class="cover-kpi${toneClass(stat)}">
      <span class="lbl">${escapeHtml(stat.label)}</span>
      <b>${statValue(stat.value)}</b>
    </div>`).join('\n')}</div>`
    : '';

  return `<div class="page cover">
  <div class="cover-panel">
    <div class="cover-deco"><i></i><i></i><i></i></div>
    <div class="cover-top">
      <span class="brand">${logo ? `<img src="${logo}" alt="">` : ''}<span>${escapeHtml(meta.department.name)}</span></span>
      <span class="cover-id">${escapeHtml(meta.classification)} &middot; ${escapeHtml(meta.id)}</span>
    </div>
    <div class="cover-main">
      <div class="cover-eyebrow">${escapeHtml(meta.kindLabel)}</div>
      <h1 class="cover-title">${escapeHtml(meta.title)}</h1>
      <div class="cover-project" dir="auto">${escapeHtml(meta.project.name)} (${escapeHtml(meta.project.key)})</div>
      ${description}
    </div>
    ${kpis}
    <div class="cover-meta">
      <div><span>${escapeHtml(meta.declaration.facts[3].label)}</span><b dir="auto">${escapeHtml(meta.departmentName)}</b></div>
      <div><span>${escapeHtml(meta.declaration.facts[4].label)}</span><b dir="auto" style="white-space:nowrap;">${escapeHtml(meta.periodLabel)} (${escapeHtml(reportRange(meta.window.from, meta.window.to))})</b></div>
      <div><span>${escapeHtml(meta.declaration.facts[5].label)}</span><b dir="auto">${escapeHtml(reportMoment(meta.generatedAt))}</b></div>
      <div><span>${escapeHtml(meta.declaration.facts[6].label)}</span><b dir="auto">${escapeHtml(meta.generatedByName)}</b></div>
    </div>
  </div>
</div>`;
}

function declarationPage(document: ReportDocument): string {
  const meta = document.meta;
  const facts = meta.declaration.facts
    .map((fact) => `<div><span>${escapeHtml(fact.label)}</span><b dir="auto">${escapeHtml(fact.value)}</b></div>`)
    .join('\n      ');
  const signature = meta.declaration.signature;
  const reviewed = signature.values.reviewedBy?.trim();
  return `<div class="page declaration">
  <div class="body-page">
    <div class="sh"><span class="n"></span><h2>${escapeHtml(meta.declaration.title)}</h2></div>
    <p class="declaration-body">${escapeHtml(meta.declaration.body)}</p>
    <div class="meta">
      ${facts}
    </div>
    <div class="sign">
      <div>
        <span>${escapeHtml(signature.labels.preparedBy)}</span>
        <b>${escapeHtml(signature.values.preparedBy)}</b>
        <u></u>
        <span>${escapeHtml(signature.labels.date)}</span>
        <b>${escapeHtml(signature.values.date)}</b>
      </div>
      <div>
        <span>${escapeHtml(signature.labels.reviewedBy)}</span>
        <b${reviewed ? '' : ' class="ns"'}>${escapeHtml(reviewed || signature.values.reviewedBy || '')}</b>
        <u></u>
        <span>${escapeHtml(signature.labels.signature)}</span>
        <b class="ns">&nbsp;</b>
      </div>
    </div>
  </div>
</div>`;
}

function contentsPage(document: ReportDocument): string {
  const items = document.sections
    .map((section) => `<li><span>${section.number}.</span><b>${escapeHtml(section.title)}</b></li>`)
    .join('\n    ');
  return `<div class="page contents">
  <div class="body-page">
    <div class="sh"><span class="n"></span><h2>${escapeHtml(document.meta.contentsTitle)}</h2></div>
    <ol>
      ${items}
    </ol>
  </div>
</div>`;
}

function sectionHtml(section: ReportSection, rtl: boolean): string {
  return `<section class="section">
  <div class="sh"><span class="n">${section.number}</span><h2>${escapeHtml(section.title)}</h2></div>
  ${section.blocks.map((block) => blockHtml(block, rtl)).join('\n  ')}
</section>`;
}

function blockHtml(block: ReportBlock, rtl: boolean): string {
  switch (block.type) {
    case 'paragraph':
      return `<p${block.muted ? ' class="muted"' : ''}>${escapeHtml(block.text)}</p>`;
    case 'subheading':
      return `<h3 class="ct2">${escapeHtml(block.text)}</h3>`;
    case 'page-break':
      return '<div class="page-break"></div>';
    case 'facts':
      return factsHtml(block.items);
    case 'image':
      return `<figure class="report-image"${block.widthMm ? ` style="max-width:${block.widthMm}mm"` : ''}>
    <img src="${escapeHtml(block.dataUrl)}" alt="${escapeHtml(block.alt)}">
    ${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ''}
  </figure>`;
    case 'stats':
      return `<div class="kpis">
    ${block.items.map((item) => `<div class="kpi${toneClass(item)}">
      <span class="lbl">${escapeHtml(item.label)}</span>
      <b>${statValue(item.value)}</b>
      ${item.hint ? `<i>${escapeHtml(item.hint)}</i>` : ''}
    </div>`).join('\n    ')}
  </div>`;
    case 'list':
      return block.items.length
        ? `<ul class="lst">${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
        : '<p class="empty muted">&mdash;</p>';
    case 'table':
      return tableHtml(block.columns, block.rows, block.ltrColumns ?? [], block.flaggedRows ?? []);
    case 'callout':
      return `<div class="callout callout-${block.tone}">
    <div class="callout-title">${escapeHtml(block.title)}</div>
    <div class="callout-detail">${escapeHtml(block.detail)}</div>
  </div>`;
    default:
      return '';
  }
}

function factsHtml(items: ReportFact[]): string {
  const rows = items
    .map((fact) => `<div><span>${escapeHtml(fact.label)}</span><b dir="auto">${escapeHtml(fact.value)}</b></div>`)
    .join('\n      ');
  return `<div class="meta">
      ${rows}
    </div>`;
}

function tableHtml(columns: string[], rows: string[][], ltrColumns: number[], flaggedRows: number[] = []): string {
  if (!rows.length) return '<p class="empty muted">&mdash;</p>';
  const head = columns
    .map((column, index) => `<th${cellClass(index, ltrColumns)}>${escapeHtml(column)}</th>`)
    .join('');
  const flagged = new Set(flaggedRows);
  const body = rows
    .map((row, rowIndex) => `<tr${flagged.has(rowIndex) ? ' class="row-flagged"' : ''}>${columns
      .map((_, index) => `<td${cellClass(index, ltrColumns)}>${escapeHtml(row[index] ?? '')}</td>`)
      .join('')}</tr>`)
    .join('\n      ');
  const wide = columns.length >= 7 ? ' t--wide' : '';
  return `<table class="t${wide}">
    <thead><tr>${head}</tr></thead>
    <tbody>
      ${body}
    </tbody>
  </table>`;
}

function cellClass(index: number, ltrColumns: number[]): string {
  return ltrColumns.includes(index) ? ' class="ltr-cell"' : '';
}

/** `hot` and `accent` are the two emphasis tones the figures grid understands. */
function toneClass(stat: ReportStat): string {
  return stat.tone === 'hot' ? ' hot' : stat.tone === 'accent' ? ' accent' : '';
}

/**
 * A figure such as `28 / 1000` prints its unit smaller, so the number leads.
 * Anything that is not a plain number over a plain number is printed as-is.
 * The value is isolated left-to-right because a score would otherwise read
 * backwards on an Arabic page.
 */
function statValue(value: string): string {
  const split = /^(\d[\d.,]*)\s*\/\s*(\d[\d.,]*)$/.exec(value);
  if (!split) return `<span dir="ltr">${escapeHtml(value)}</span>`;
  return `<span dir="ltr">${escapeHtml(split[1])}<small> / ${escapeHtml(split[2])}</small></span>`;
}

/** Only a raster data URL is printed as a logo; anything else is dropped. */
function imageSource(value: string | null | undefined): string | null {
  return /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(value ?? '') ? value as string : null;
}

/** Escapes every character that could end a text node or open an attribute. */
function escapeHtml(value: string | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
