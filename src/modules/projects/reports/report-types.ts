/**
 * Report vocabulary and the document model shared by both renderers.
 *
 * One model, two files: the PDF and the DOCX are printed from the same sections,
 * so a number can never disagree between the two downloads. Nothing here touches
 * the database or the filesystem, which keeps the assembly rules testable.
 */

export const REPORT_KINDS = ['assessment_alert', 'inventory_detail'] as const;
export const REPORT_PERIODS = ['daily', 'weekly', 'monthly'] as const;
export const REPORT_FORMATS = ['pdf', 'docx'] as const;
export const REPORT_LANGS = ['ar', 'en'] as const;

export type ReportKind = (typeof REPORT_KINDS)[number];
export type ReportPeriod = (typeof REPORT_PERIODS)[number];
export type ReportFormat = (typeof REPORT_FORMATS)[number];
export type ReportLang = (typeof REPORT_LANGS)[number];

/** Days covered by each period, including the generation day. */
export const REPORT_PERIOD_DAYS: Record<ReportPeriod, number> = {
  daily: 1,
  weekly: 7,
  monthly: 30,
};

/** Content types served by the download endpoint. */
export const REPORT_CONTENT_TYPES: Record<ReportFormat, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export const REPORT_EXTENSIONS: Record<ReportFormat, string> = {
  pdf: 'pdf',
  docx: 'docx',
};

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ReportWindow {
  /** First instant of the first covered UTC day. */
  from: Date;
  /** Last instant of the generation day. */
  to: Date;
}

/**
 * A report window is day-aligned in UTC so "daily" means a day, not 24 hours
 * from an arbitrary click. The end is the last instant of today, which keeps
 * every row created today inside the period.
 */
export function resolveReportWindow(period: ReportPeriod, now: Date): ReportWindow {
  const days = REPORT_PERIOD_DAYS[period];
  const endOfToday = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    23,
    59,
    59,
    999,
  );
  const start = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() - (days - 1),
    0,
    0,
    0,
    0,
  );
  return { from: new Date(start), to: new Date(endOfToday) };
}

/** True when `value` falls inside the window, inclusive on both ends. */
export function withinWindow(value: Date | string | null | undefined, window: ReportWindow): boolean {
  if (!value) return false;
  const stamp = new Date(value).getTime();
  return !Number.isNaN(stamp)
    && stamp >= window.from.getTime()
    && stamp <= window.to.getTime();
}

/** `YYYYMMDD` in UTC, used in document and file names. */
export function reportDateStamp(date: Date): string {
  return `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}`;
}

/** Short, stable code per kind so a document id stays readable. */
export const REPORT_KIND_CODES: Record<ReportKind, string> = {
  assessment_alert: 'AA',
  inventory_detail: 'INV',
};

/**
 * A document id is deterministic for one project, kind and day, which makes a
 * printed copy traceable without storing another table.
 */
export function reportDocumentId(projectKey: string, kind: ReportKind, date: Date): string {
  return `${projectKey}-${REPORT_KIND_CODES[kind]}-${reportDateStamp(date)}`;
}

export interface ReportFact {
  label: string;
  value: string;
}

/** One figure in the summary grid, with the sentence that explains it. */
export interface ReportStat {
  label: string;
  value: string;
  hint: string;
  /**
   * Emphasis for the figure. `hot` marks a count that needs attention and
   * `accent` marks the headline score; both are printed on a tinted surface
   * with a full border, so the tone never relies on colour alone.
   */
  tone?: 'hot' | 'accent';
}

/**
 * Blocks are the only content primitives. Both renderers must handle every
 * variant, so adding one is a deliberate change in two places rather than a
 * paragraph of HTML that the DOCX silently drops.
 */
export type ReportBlock =
  | { type: 'paragraph'; text: string; muted?: boolean }
  /** A heading inside a section, used to give each record its own block. */
  | { type: 'subheading'; text: string }
  /** Starts a new printed page; the subject of the next blocks owns that page. */
  | { type: 'page-break' }
  | { type: 'facts'; items: ReportFact[] }
  /** A logo or photo as a data URL; both renderers print the same bytes. */
  | { type: 'image'; dataUrl: string; alt: string; widthMm?: number; caption?: string }
  /** A grid of headline figures, each with a short explanation. */
  | { type: 'stats'; items: ReportStat[] }
  | { type: 'list'; items: string[] }
  | {
    type: 'table';
    columns: string[];
    rows: string[][];
    /** Column indexes rendered left-to-right inside an RTL page. */
    ltrColumns?: number[];
    /**
     * Row indexes that carry a deficiency, such as a technology with no
     * detected version. Printed with a red band, and the row itself still
     * states the missing value in words so colour is never the only signal.
     */
    flaggedRows?: number[];
  }
  | { type: 'callout'; tone: 'critical' | 'warning' | 'info'; title: string; detail: string };

export interface ReportSection {
  number: number;
  title: string;
  blocks: ReportBlock[];
}

export interface ReportMeta {
  id: string;
  lang: ReportLang;
  kind: ReportKind;
  period: ReportPeriod;
  title: string;
  kindLabel: string;
  periodLabel: string;
  classification: string;
  project: {
    id: number;
    key: string;
    name: string;
    description: string | null;
    status: string;
    /** The project mark, printed on the summary card. */
    logoDataUrl: string | null;
  };
  departmentName: string;
  /** Department identity: the logo and the name printed in the running header. */
  department: {
    name: string;
    logoDataUrl: string | null;
  };
  /** The accountable contact, when one is recorded on the project. */
  owner: {
    name: string;
    jobTitle: string | null;
    email: string | null;
    phone: string | null;
    organization: string | null;
  } | null;
  ownerName: string | null;
  generatedAt: Date;
  generatedByName: string;
  window: ReportWindow;
  declaration: {
    title: string;
    body: string;
    facts: ReportFact[];
    /** Signature block: column headings and the values already known. */
    signature: {
      labels: { preparedBy: string; reviewedBy: string; date: string; signature: string };
      values: { preparedBy: string; reviewedBy: string; date: string };
    };
  };
  contentsTitle: string;
  /**
   * The four figures the cover carries. Optional so a document built by a test
   * or a caller without the snapshot still renders; the cover then falls back
   * to the first figures grid in the document.
   */
  coverStats?: ReportStat[];
}

export interface ReportDocument {
  meta: ReportMeta;
  sections: ReportSection[];
}

export interface ReportRequest {
  kind: ReportKind;
  period: ReportPeriod;
  format: ReportFormat;
  lang: ReportLang;
}

export interface ReportCatalog {
  project: { id: number; key: string; name: string; status: string };
  kinds: Array<{ value: ReportKind; label: string; description: string; sections: string[] }>;
  periods: Array<{ value: ReportPeriod; label: string; from: string; to: string }>;
  formats: Array<{ value: ReportFormat; label: string; extension: string }>;
  languages: Array<{ value: ReportLang; label: string }>;
  counts: {
    assets: number;
    activeAssets: number;
    suspendedAssets: number;
    technologies: number;
    findings: number;
    assessments: {
      total: number;
      active: number;
      expiringSoon: number;
      expiredAuthorization: number;
      coverageRate: number;
      coveredAssets: number;
      uncoveredAssets: number;
      totalAssets: number;
    };
  };
  defaults: ReportRequest;
  generatedAt: string;
}

export interface GeneratedReport {
  filename: string;
  contentType: string;
  buffer: Buffer;
}
