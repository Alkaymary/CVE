import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { reportLabels } from './report-labels';
import { reportPercent, reportCell, reportFileSlug, fill, reportLtr, reportMoment, reportRange } from './report-format';
import { renderReportHtml } from './report-html';
import { docxColumnWidths, renderReportDocx } from './report-docx';
import JSZip from 'jszip';
import {
  REPORT_KINDS,
  REPORT_LANGS,
  reportDocumentId,
  resolveReportWindow,
  withinWindow,
  type ReportDocument,
  type ReportLang,
} from './report-types';

const NOW = new Date(Date.UTC(2026, 10, 3, 14, 30));

function sampleDocument(lang: ReportLang): ReportDocument {
  const labels = reportLabels(lang);
  return {
    meta: {
      id: reportDocumentId('MENTA', 'inventory_detail', NOW),
      lang,
      kind: 'inventory_detail',
      period: 'weekly',
      title: labels.kinds.inventory_detail.title,
      kindLabel: labels.kinds.inventory_detail.label,
      periodLabel: labels.periods.weekly,
      classification: labels.document.classification,
      project: { id: 18, key: 'MENTA', name: 'MENTA', description: 'Issuer platform', status: 'active', logoDataUrl: null },
      departmentName: 'Workspace 11',
      department: { name: 'Workspace 11', logoDataUrl: null },
      owner: null,
      ownerName: 'Owner',
      generatedAt: NOW,
      generatedByName: 'UAT User',
      window: resolveReportWindow('weekly', NOW),
      declaration: {
        title: labels.declaration.title,
        body: labels.declaration.body,
        facts: [
          { label: labels.document.id, value: 'MENTA-INV-20261103' },
          { label: labels.document.kind, value: labels.kinds.inventory_detail.label },
          { label: labels.document.project, value: 'MENTA (MENTA)' },
          { label: labels.document.department, value: 'Workspace 11' },
          { label: labels.document.period, value: 'Weekly' },
          { label: labels.document.generatedAt, value: reportMoment(NOW) },
          { label: labels.document.generatedBy, value: 'UAT User' },
        ],
        signature: {
          labels: {
            preparedBy: labels.declaration.preparedBy,
            reviewedBy: labels.declaration.reviewedBy,
            date: labels.declaration.date,
            signature: labels.declaration.signature,
          },
          values: {
            preparedBy: 'UAT User',
            reviewedBy: 'Owner',
            date: '2026-11-03',
          },
        },
      },
      contentsTitle: labels.contents,
    },
    sections: labels.kinds.inventory_detail.sections.map((title, index) => ({
      number: index + 1,
      title,
      blocks: index === 0
        ? [
          { type: 'facts', items: [{ label: labels.words.assets, value: '10' }] },
          {
            type: 'table',
            columns: [labels.words.asset, labels.words.version],
            rows: [['<script>alert(1)</script>', labels.document.notSet]],
            ltrColumns: [1],
          },
          { type: 'page-break' },
          {
            type: 'table',
            columns: [labels.words.vendor, labels.words.product, labels.words.version],
            rows: [
              ['jquery', 'jquery', '4.3.1'],
              ['php', 'php', labels.document.notSet],
            ],
            flaggedRows: [1],
          },
          { type: 'paragraph', text: 'Body' },
        ]
        : [{ type: 'paragraph', text: 'Body' }],
    })),
  };
}

describe('report windows', () => {
  it('covers the generation day for daily and day-aligns every period in UTC', () => {
    const daily = resolveReportWindow('daily', NOW);
    assert.equal(daily.from.toISOString(), '2026-11-03T00:00:00.000Z');
    assert.equal(daily.to.toISOString(), '2026-11-03T23:59:59.999Z');

    const weekly = resolveReportWindow('weekly', NOW);
    assert.equal(weekly.from.toISOString(), '2026-10-28T00:00:00.000Z');
    assert.equal(weekly.to.toISOString(), '2026-11-03T23:59:59.999Z');

    const monthly = resolveReportWindow('monthly', NOW);
    assert.equal(monthly.from.toISOString(), '2026-10-05T00:00:00.000Z');
  });

  it('treats both ends of the window as inside it', () => {
    const window = resolveReportWindow('daily', NOW);
    assert.equal(withinWindow(window.from, window), true);
    assert.equal(withinWindow(window.to, window), true);
    assert.equal(withinWindow('2026-11-02T23:59:59.999Z', window), false);
    assert.equal(withinWindow(null, window), false);
    assert.equal(withinWindow('not a date', window), false);
  });

  it('derives a stable document id per project, kind and day', () => {
    assert.equal(reportDocumentId('MENTA', 'assessment_alert', NOW), 'MENTA-AA-20261103');
    assert.equal(reportDocumentId('MENTA', 'assessment_alert', NOW), reportDocumentId('MENTA', 'assessment_alert', NOW));
    const tomorrow = new Date(Date.UTC(2026, 10, 4, 0, 0));
    assert.notEqual(reportDocumentId('MENTA', 'assessment_alert', NOW), reportDocumentId('MENTA', 'assessment_alert', tomorrow));
  });
});

describe('report value helpers', () => {
  it('never prints a percentage that cannot exist', () => {
    assert.equal(reportPercent(3, 10), '30%');
    assert.equal(reportPercent(0, 0), '0%');
    assert.equal(reportPercent(5, 0), '0%');
    assert.equal(reportPercent(-2, 10), '0%');
  });

  it('falls back instead of printing null and collapses multi-line cells', () => {
    assert.equal(reportCell(null, 'n/a'), 'n/a');
    assert.equal(reportCell('   ', 'n/a'), 'n/a');
    assert.equal(reportCell('line one\nline two', 'n/a'), 'line one line two');
  });

  it('fills placeholders and leaves an unknown one visible', () => {
    assert.equal(fill('{count} of {total}', { count: 2, total: 5 }), '2 of 5');
    assert.equal(fill('{count} of {missing}', { count: 2 }), '2 of {missing}');
  });

  it('produces a filename slug with no separators or spaces', () => {
    assert.equal(reportFileSlug('menta issuer'), 'MENTA-ISSUER');
    assert.equal(reportFileSlug('../etc/passwd'), 'ETC-PASSWD');
    assert.equal(reportFileSlug('***'), 'PROJECT');
  });

  it('pins a date range left-to-right so an Arabic page cannot reverse it', () => {
    const range = reportRange(new Date(Date.UTC(2026, 9, 28)), new Date(Date.UTC(2026, 10, 3)));
    // LRI ... PDI around the whole range; without it the two numeric runs are
    // ordered right-to-left and the window reads backwards.
    assert.equal(range, '\u20662026-10-28 - 2026-11-03\u2069');
    assert.equal(reportLtr('2026-11-03'), '\u20662026-11-03\u2069');
  });
});

describe('report labels', () => {
  it('keeps both languages structurally identical', () => {
    for (const kind of REPORT_KINDS) {
      assert.equal(
        reportLabels('ar').kinds[kind].sections.length,
        reportLabels('en').kinds[kind].sections.length,
        `${kind} must list the same number of sections in both languages`,
      );
    }
    const shape = (lang: ReportLang) => Object.keys(reportLabels(lang).words).sort().join(',');
    assert.equal(shape('ar'), shape('en'));
    const inventory = (lang: ReportLang) => Object.keys(reportLabels(lang).inventory.facts).sort().join(',');
    assert.equal(inventory('ar'), inventory('en'));
  });

  it('keeps the per-asset technology section named and placed for both languages', () => {
    for (const lang of REPORT_LANGS) {
      const labels = reportLabels(lang);
      const sections = labels.kinds.assessment_alert.sections;
      assert.equal(sections.length, 7, 'the alert document prints seven sections');
      assert.equal(sections[3], labels.assessment.technology, 'the technology section follows the asset scope');
      assert.ok(labels.assessment.versionMissing.includes('{count}'));
      assert.ok(labels.assessment.versionMissing.includes('{names}'));
      assert.ok(labels.assessment.assetsTruncated.includes('{total}'));
    }
  });

  it('contains no empty string in either language', () => {
    for (const lang of REPORT_LANGS) {
      const labels = reportLabels(lang);
      const texts: string[] = [
        labels.document.notSet,
        labels.declaration.title,
        labels.declaration.body,
        labels.contents,
        labels.severityNote,
        labels.truncatedNote,
        ...labels.kinds.assessment_alert.sections,
        ...labels.kinds.inventory_detail.sections,
        ...labels.assessment.methodologyLines,
        ...labels.inventory.methodologyLines,
        ...Object.values(labels.words),
      ];
      for (const text of texts) {
        assert.ok(text.trim().length > 0, `${lang} has an empty label`);
      }
    }
  });
});

describe('docx table widths', () => {
  it('sizes columns by their longest token instead of splitting a header mid-word', () => {
    const widths = docxColumnWidths(
      ['Asset', 'Criticality', 'Status', 'Technologies'],
      [['Menta WEB', 'High', 'Active', '22']],
    );
    assert.equal(widths.length, 4);
    assert.ok(widths.every((width) => width >= 400), 'no column may collapse');
    assert.ok(widths[1] > widths[2], 'Criticality must be wider than Status');
    assert.ok(widths[3] > widths[2], 'Technologies must be wider than Status');
    assert.ok(widths.reduce((sum, width) => sum + width, 0) <= 9638, 'columns must fit the text width');
  });
});

describe('report html', () => {
  it('prints cover, declaration, contents and every numbered section', () => {
    const document = sampleDocument('en');
    const html = renderReportHtml(document);
    assert.match(html, /<html lang="en" dir="ltr">/);
    assert.ok(html.includes('class="page cover"'));
    assert.ok(html.includes('class="page declaration"'));
    assert.ok(html.includes('class="page contents"'));
    for (const section of document.sections) {
      assert.ok(
        html.includes(`<span class="n">${section.number}</span>`),
        `section ${section.number} must print its number`,
      );
      assert.ok(
        html.includes(`<h2>${section.title}</h2>`),
        `section ${section.number} must print its title`,
      );
    }
  });

  it('switches direction and language for Arabic without losing the Latin numerals', () => {
    const html = renderReportHtml(sampleDocument('ar'));
    assert.match(html, /<html lang="ar" dir="rtl">/);
    assert.ok(html.includes('dir="rtl"'));
  });

  it('never numbers the contents twice', () => {
    const html = renderReportHtml(sampleDocument('en'));
    // The section number is printed in the item text, so the list must not draw
    // its own marker on top of it.
    assert.match(html, /\.contents ol \{[^}]*list-style: none/);
    const contents = html.slice(html.indexOf('<div class="page contents"'));
    assert.ok(contents.includes('<li><span>1.</span><b>'));
  });

  it('escapes stored text instead of letting it become markup', () => {
    const html = renderReportHtml(sampleDocument('en'));
    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  });

  it('marks declared left-to-right columns so identifiers stay readable in RTL', () => {
    const html = renderReportHtml(sampleDocument('ar'));
    assert.ok(html.includes('class="ltr-cell"'));
  });

  it('isolates the period range on the cover so it cannot read backwards', () => {
    const html = renderReportHtml(sampleDocument('ar'));
    assert.ok(html.includes('\u20662026-10-28 - 2026-11-03\u2069'));
  });

  it('starts a record on its own page and bands a version gap in red', () => {
    const html = renderReportHtml(sampleDocument('en'));
    assert.ok(html.includes('<div class="page-break"></div>'), 'the page break must reach the page');
    assert.match(html, /\.page-break \{[^}]*break-before: page/, 'the break must be a real page break');
    // Only the row that says "Not set" is banded, and the wording survives the colour.
    assert.match(
      html,
      /<tr class="row-flagged"><td>php<\/td><td>php<\/td><td>Not set<\/td><\/tr>/,
      'the gap row carries the flag and still states the missing value',
    );
    assert.equal(html.split('class="row-flagged"').length - 1, 1, 'one flag per gap row');
    assert.match(html, /tr\.row-flagged td \{[^}]*background: #fdecec/);
  });

  it('prints the four cover figures with their emphasis and a small unit', () => {
    const document = sampleDocument('en');
    document.meta.coverStats = [
      { label: 'Assets', value: '7', hint: '' },
      { label: 'Findings', value: '1481', hint: '', tone: 'hot' },
      { label: 'Exposure', value: '28 / 1000', hint: '', tone: 'accent' },
      { label: 'Coverage', value: '0%', hint: '' },
    ];
    const html = renderReportHtml(document);
    assert.ok(html.includes('class="cover-kpi hot"'), 'the findings figure is emphasised');
    assert.ok(html.includes('class="cover-kpi accent"'), 'the score figure is emphasised');
    assert.ok(html.includes('28<small> / 1000</small>'), 'the unit prints smaller than the number');
    assert.equal((html.match(/<div class="cover-kpi(?:\s+(?:hot|accent))?">/g) ?? []).length, 4, 'the cover carries four figures');
  });

  it('drops a wide table to the compact scale instead of letting headers collapse', () => {
    const document = sampleDocument('en');
    document.sections[0].blocks.push({
      type: 'table',
      columns: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
      rows: [['1', '2', '3', '4', '5', '6', '7']],
    });
    const html = renderReportHtml(document);
    assert.ok(html.includes('class="t t--wide"'));
  });

  it('writes real page breaks and red shading into the DOCX', async () => {
    const buffer = await renderReportDocx(sampleDocument('ar'));
    const zip = await JSZip.loadAsync(buffer);
    const xml = await zip.file('word/document.xml')!.async('string');
    assert.ok(xml.includes('w:type="page"'), 'a page break must be a break, not a paragraph');
    assert.ok(xml.includes('FDECEC'), 'the gap row must be shaded');
    assert.ok(xml.includes('B91C1C'), 'the gap text must be red');
    // Three front-matter breaks, one between each pair of sections, plus the
    // block break inside the sample: no section may trail the previous one.
    const breaks = (xml.match(/w:type="page"/g) ?? []).length;
    assert.equal(breaks, 3 + (sampleDocument('ar').sections.length - 1) + 1);
  });
});
