import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  PageBreak,
  PageNumber,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { ReportBlock, ReportDocument, ReportFact, ReportSection, ReportStat } from './report-types';
import { reportDay, reportMoment, reportRange } from './report-format';

/**
 * A4 in twips, with a 2 cm margin, which leaves 9638 twips of text width.
 * Tables are sized from that number so they never spill into the margin.
 */
const PAGE = { width: 11906, height: 16838 };
const MARGIN = 1134;
const CONTENT_WIDTH = PAGE.width - MARGIN * 2;

/** Characters, not twips: the widest token a column is allowed to size itself by. */
const MAX_WIDTH_UNITS = 16;

/** Word sizes are half-points: 20 = 10pt, the body size of every section. */
const SIZE = { title: 44, heading: 28, subheading: 22, body: 20, small: 16 };
const COLOR = { ink: '1F2937', muted: '6B7280', accent: '1D4ED8', rule: 'D1D5DB', gap: 'B91C1C' };

/**
 * Distributes the text width across the columns by how wide their longest
 * unbreakable token is, not evenly.
 *
 * Equal widths are the obvious choice and the wrong one: nine columns of a
 * register leave 15.7 mm of usable cell, which is narrower than the word
 * "Criticality", so Word splits the header mid-word. Weighting by the longest
 * token keeps every header intact and lets the long free-text columns take the
 * remainder, where the content wraps at spaces as intended. The cap stops one
 * unbroken URL from claiming a whole page width.
 */
export function docxColumnWidths(columns: string[], rows: string[][]): number[] {
  const longestToken = (text: string): number => {
    let longest = 1;
    for (const word of String(text).split(/\s+/)) {
      if (word.length > longest) longest = word.length;
    }
    return longest;
  };
  const needs = columns.map((column, index) => {
    let need = Math.min(MAX_WIDTH_UNITS, longestToken(column));
    for (const row of rows) {
      const token = longestToken(row[index] ?? '');
      if (token > need) need = Math.min(MAX_WIDTH_UNITS, token);
      if (need >= MAX_WIDTH_UNITS) break;
    }
    return Math.max(1, need);
  });
  const total = needs.reduce((sum, need) => sum + need, 0) || 1;
  return needs.map((need) => Math.max(400, Math.floor((CONTENT_WIDTH * need) / total)));
}
const CALL_OUT_FILL: Record<'critical' | 'warning' | 'info', string> = {
  critical: 'FDECEC',
  warning: 'FFF6E5',
  info: 'EAF1FB',
};

/** Decodes a stored data URL into the bytes a Word image run needs. */
function decodeImage(dataUrl: string | null | undefined): { data: Buffer; type: 'png' | 'jpg' } | null {
  if (!dataUrl) return null;
  const match = /^data:image\/(png|jpe?g);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
  if (!match) return null;
  const type = match[1].toLowerCase() === 'png' ? 'png' : 'jpg';
  const data = Buffer.from(match[2], 'base64');
  return data.length ? { data, type } : null;
}

/** Renders the shared document model as a Word file. */
export async function renderReportDocx(document: ReportDocument): Promise<Buffer> {
  const rtl = document.meta.lang === 'ar';
  const font = rtl ? 'Arial' : 'Calibri';
  const align = rtl ? AlignmentType.RIGHT : AlignmentType.LEFT;

  const run = (text: string, options: {
    bold?: boolean;
    size?: number;
    color?: string;
    ltr?: boolean;
  } = {}): TextRun => new TextRun({
    text,
    bold: options.bold,
    size: options.size ?? SIZE.body,
    color: options.color ?? COLOR.ink,
    font,
    rightToLeft: options.ltr ? false : rtl,
  });

  const paragraph = (text: string, options: {
    bold?: boolean;
    size?: number;
    color?: string;
    ltr?: boolean;
    after?: number;
    before?: number;
    indent?: number;
    alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
  } = {}): Paragraph => new Paragraph({
    alignment: options.alignment ?? align,
    bidirectional: rtl && !options.ltr,
    indent: options.indent ? { left: options.indent } : undefined,
    spacing: {
      after: options.after ?? 120,
      before: options.before ?? 0,
      line: 276,
    },
    children: [run(text, options)],
  });

  const heading = (text: string): Paragraph => new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: align,
    bidirectional: rtl,
    spacing: { before: 360, after: 160, line: 276 },
    children: [run(text, { bold: true, size: SIZE.heading, color: COLOR.ink })],
  });

  const subheading = (text: string): Paragraph => new Paragraph({
    heading: HeadingLevel.HEADING_2,
    alignment: align,
    bidirectional: rtl,
    spacing: { before: 240, after: 100, line: 276 },
    children: [run(text, { bold: true, size: SIZE.subheading })],
  });

  const rule = (): Paragraph => new Paragraph({
    spacing: { before: 60, after: 200 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: COLOR.rule, space: 1 },
    },
    children: [],
  });

  const factParagraph = (fact: ReportFact): Paragraph => new Paragraph({
    alignment: align,
    bidirectional: rtl,
    spacing: { after: 60, line: 260 },
    children: [
      run(`${fact.label}: `, { bold: true }),
      run(fact.value),
    ],
  });

  const cellParagraph = (text: string, options: { bold?: boolean; ltr?: boolean; flagged?: boolean } = {}): Paragraph =>
    new Paragraph({
      alignment: rtl && !options.ltr ? AlignmentType.RIGHT : AlignmentType.LEFT,
      bidirectional: rtl && !options.ltr,
      spacing: { after: 40, line: 240 },
      children: [run(text, {
        bold: options.bold || options.flagged,
        size: SIZE.small,
        ltr: options.ltr,
        color: options.flagged ? COLOR.gap : COLOR.ink,
      })],
    });

  const table = (
    columns: string[],
    rows: string[][],
    ltrColumns: number[] = [],
    flaggedRows: number[] = [],
  ): Table => {
    const widths = docxColumnWidths(columns, rows);
    const flagged = new Set(flaggedRows);
    const header = new TableRow({
      tableHeader: true,
      cantSplit: true,
      children: columns.map((column, index) => new TableCell({
        width: { size: widths[index], type: WidthType.DXA },
        shading: { fill: 'F1F5F9', type: ShadingType.CLEAR, color: 'auto' },
        margins: { top: 60, bottom: 60, left: 90, right: 90 },
        children: [cellParagraph(column, { bold: true, ltr: ltrColumns.includes(index) })],
      })),
    });
    const body = rows.map((row, rowIndex) => {
      // The red band marks a deficiency row; the cell text still says what is
      // missing, so the meaning survives a black-and-white print.
      const isGap = flagged.has(rowIndex);
      return new TableRow({
        cantSplit: true,
        children: columns.map((_, index) => new TableCell({
          width: { size: widths[index], type: WidthType.DXA },
          shading: isGap ? { fill: 'FDECEC', type: ShadingType.CLEAR, color: 'auto' } : undefined,
          margins: { top: 50, bottom: 50, left: 90, right: 90 },
          children: [cellParagraph(row[index] ?? '', { ltr: ltrColumns.includes(index), flagged: isGap })],
        })),
      });
    });
    return new Table({
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      columnWidths: widths,
      visuallyRightToLeft: rtl,
      rows: [header, ...body],
      borders: {
        top: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        left: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        right: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: COLOR.rule },
        insideVertical: { style: BorderStyle.SINGLE, size: 2, color: COLOR.rule },
      },
    });
  };

  const callout = (tone: 'critical' | 'warning' | 'info', title: string, detail: string): Table =>    new Table({
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      columnWidths: [CONTENT_WIDTH],
      visuallyRightToLeft: rtl,
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: CONTENT_WIDTH, type: WidthType.DXA },
              shading: { fill: CALL_OUT_FILL[tone], type: ShadingType.CLEAR, color: 'auto' },
              margins: { top: 140, bottom: 140, left: 160, right: 160 },
              children: [
                new Paragraph({
                  alignment: align,
                  bidirectional: rtl,
                  spacing: { after: 80, line: 260 },
                  children: [run(title, { bold: true, size: SIZE.body })],
                }),
                new Paragraph({
                  alignment: align,
                  bidirectional: rtl,
                  spacing: { after: 0, line: 260 },
                  children: [run(detail, { size: SIZE.small })],
                }),
              ],
            }),
          ],
        }),
      ],
      borders: {
        top: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        left: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        right: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
      },
    });

  const statsTable = (items: ReportStat[]): Table => {
    const columns = 3;
    const width = Math.floor(CONTENT_WIDTH / columns);
    const rows: ReportStat[][] = [];
    for (let index = 0; index < items.length; index += columns) {
      rows.push(items.slice(index, index + columns));
    }
    return new Table({
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      columnWidths: [width, width, width],
      visuallyRightToLeft: rtl,
      rows: rows.map((row) => new TableRow({
        cantSplit: true,
        children: Array.from({ length: columns }, (_, index) => {
          const item = row[index];
          return new TableCell({
            width: { size: width, type: WidthType.DXA },
            margins: { top: 90, bottom: 90, left: 110, right: 110 },
            children: item
              ? [
                cellParagraph(item.label, { bold: true }),
                new Paragraph({
                  alignment: rtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
                  bidirectional: rtl,
                  spacing: { after: 30, line: 240 },
                  children: [run(item.value, { bold: true, size: SIZE.subheading })],
                }),
                ...(item.hint
                  ? [new Paragraph({
                    alignment: rtl ? AlignmentType.RIGHT : AlignmentType.LEFT,
                    bidirectional: rtl,
                    spacing: { after: 0, line: 220 },
                    children: [run(item.hint, { size: SIZE.small, color: COLOR.muted })],
                  })]
                  : []),
              ]
              : [cellParagraph('', {})],
          });
        }),
      })),
      borders: {
        top: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        left: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        right: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: COLOR.rule },
        insideVertical: { style: BorderStyle.SINGLE, size: 2, color: COLOR.rule },
      },
    });
  };

  const imageBlock = (dataUrl: string, alt: string): Array<Paragraph> => {
    const image = decodeImage(dataUrl);
    if (!image) return [];
    return [new Paragraph({
      alignment: align,
      spacing: { after: 140 },
      children: [new ImageRun({
        data: image.data,
        type: image.type,
        transformation: { width: 96, height: 96 },
        altText: { title: alt, description: alt, name: alt },
      })],
    })];
  };

  const block = (item: ReportBlock): Array<Paragraph | Table> => {
    switch (item.type) {
      case 'paragraph':
        return [paragraph(item.text, { color: item.muted ? COLOR.muted : COLOR.ink })];
      case 'subheading':
        return [subheading(item.text)];
      case 'page-break':
        return [new Paragraph({ children: [new PageBreak()] })];
      case 'facts':
        return item.items.map(factParagraph);
      case 'image':
        return imageBlock(item.dataUrl, item.alt);
      case 'stats':
        return [statsTable(item.items)];
      case 'list':
        return item.items.map((line) => paragraph(line, { indent: 360, after: 80 }));
      case 'table':
        return [table(item.columns, item.rows, item.ltrColumns, item.flaggedRows)];
      case 'callout':
        return [callout(item.tone, item.title, item.detail)];
      default:
        return [];
    }
  };

  const sectionBody = (section: ReportSection, first: boolean): Array<Paragraph | Table> => [
    // The contents page ends with a break, so only the later sections need one.
    ...(first ? [] : [new Paragraph({ children: [new PageBreak()] })]),
    heading(`${section.number}. ${section.title}`),
    ...section.blocks.flatMap(block),
  ];

  const children: Array<Paragraph | Table> = [];
  const meta = document.meta;
  const signature = meta.declaration.signature;
  // The cover carries identity only; the declaration page repeats the full set
  // so the signed page can stand on its own without the cover.
  const coverFacts: ReportFact[] = [
    { label: meta.declaration.facts[0].label, value: meta.id },
    { label: meta.declaration.facts[3].label, value: meta.departmentName },
    {
      label: meta.declaration.facts[4].label,
      value: `${meta.periodLabel} (${reportRange(meta.window.from, meta.window.to)})`,
    },
    { label: meta.declaration.facts[5].label, value: reportMoment(meta.generatedAt) },
    { label: meta.declaration.facts[6].label, value: meta.generatedByName },
  ];

  // Cover page.
  children.push(
    paragraph(meta.classification.toUpperCase(), {
      bold: true,
      size: SIZE.small,
      color: COLOR.muted,
      after: 240,
    }),
    rule(),
    new Paragraph({
      alignment: align,
      bidirectional: rtl,
      spacing: { before: 240, after: 160, line: 320 },
      children: [run(meta.title, { bold: true, size: SIZE.title })],
    }),
    paragraph(meta.kindLabel, { size: SIZE.subheading, color: COLOR.accent, after: 320 }),
    paragraph(`${meta.project.name} (${meta.project.key})`, { bold: true, size: SIZE.heading, after: 160 }),
    paragraph(
      `${meta.departmentName} | ${meta.periodLabel} | ${reportRange(meta.window.from, meta.window.to)}`,
      { size: SIZE.small, color: COLOR.muted, after: 320 },
    ),
    rule(),
    ...coverFacts.map(factParagraph),
    new Paragraph({ children: [new PageBreak()] }),

    // Declaration page: the same identity, a signed statement, and the blanks.
    heading(meta.declaration.title),
    paragraph(meta.declaration.body, { after: 240 }),
    rule(),
    ...meta.declaration.facts.map(factParagraph),
    paragraph('', { after: 160 }),
    table(
      [signature.labels.preparedBy, signature.labels.reviewedBy],
      [[signature.values.preparedBy, signature.values.reviewedBy]],
    ),
    paragraph('', { after: 120 }),
    table(
      [signature.labels.date, signature.labels.signature],
      [[signature.values.date, '']],
    ),
    new Paragraph({ children: [new PageBreak()] }),

    // Contents page, then a page break before the body.
    heading(meta.contentsTitle),
    ...document.sections.map((section) => paragraph(
      `${section.number}. ${section.title}`,
      { after: 100, size: SIZE.body },
    )),
    new Paragraph({ children: [new PageBreak()] }),
  );

  for (const [index, section] of document.sections.entries()) {
    children.push(...sectionBody(section, index === 0));
  }

  const departmentLogo = decodeImage(meta.department.logoDataUrl);
  const header = new Header({
    children: [
      new Paragraph({
        alignment: align,
        bidirectional: rtl,
        spacing: { after: 60 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR.rule, space: 2 },
        },
        children: [
          ...(departmentLogo
            ? [new ImageRun({
              data: departmentLogo.data,
              type: departmentLogo.type,
              transformation: { width: 40, height: 40 },
              altText: {
                title: meta.department.name,
                description: meta.department.name,
                name: meta.department.name,
              },
            })]
            : []),
          run(`  ${meta.department.name}`, { bold: true, size: SIZE.body }),
          run(`   ${meta.project.name} · ${meta.id}`, { size: SIZE.small, color: COLOR.muted }),
        ],
      }),
    ],
  });

  const footer = new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 80 },
        children: [
          run(`${meta.classification} | ${meta.id} | `, { size: SIZE.small, color: COLOR.muted }),
          new TextRun({
            children: [PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES],
            size: SIZE.small,
            color: COLOR.muted,
            font,
          }),
        ],
      }),
    ],
  });

  const file = new Document({
    creator: meta.generatedByName,
    title: meta.title,
    description: `${meta.kindLabel} - ${meta.project.name}`,
    subject: meta.id,
    sections: [
      {
        properties: {
          page: {
            size: { width: PAGE.width, height: PAGE.height },
            margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN },
          },
        },
        headers: { default: header },
        footers: { default: footer },
        children,
      },
    ],
  });

  return Packer.toBuffer(file);
}
