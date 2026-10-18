import { createHash } from 'crypto';
import { NvdCve, NvdCpeMatch, NvdLangValue, NvdMetrics } from './nvd.types';

export interface CvssInfo {
  score: number | null;
  severity: string | null;
  vector: string | null;
}

export interface CpeRow {
  part: string;
  vendor: string;
  product: string;
  version: string | null;
  versionStartIncluding: string | null;
  versionStartExcluding: string | null;
  versionEndIncluding: string | null;
  versionEndExcluding: string | null;
  vulnerable: boolean;
}

export interface RefRow {
  url: string;
  source: string | null;
  tags: string[] | null;
}

export interface MappedCve {
  year: number;
  description: string | null;
  cvssScore: number | null;
  severity: string | null;
  vector: string | null;
  cwe: string | null;
  published: Date | null;
  modified: Date | null;
  cpes: CpeRow[];
  references: RefRow[];
}

export function mapNvdCve(cve: NvdCve): MappedCve {
  const cvss = pickCvss(cve.metrics);
  return {
    year: parseYear(cve.id),
    description: pickEnglish(cve.descriptions),
    cvssScore: cvss.score,
    severity: cvss.severity,
    vector: cvss.vector,
    cwe: cve.weaknesses?.[0]?.description?.[0]?.value ?? null,
    published: cve.published ? new Date(cve.published) : null,
    modified: cve.lastModified ? new Date(cve.lastModified) : null,
    cpes: extractCpes(cve.configurations),
    references: extractReferences(cve.references),
  };
}

export function severityFromScore(score: number): string | null {
  if (score >= 9) return 'CRITICAL';
  if (score >= 7) return 'HIGH';
  if (score >= 4) return 'MEDIUM';
  if (score > 0) return 'LOW';
  return null;
}

function pickCvss(metrics?: NvdMetrics): CvssInfo {
  const groups = [metrics?.cvssMetricV31, metrics?.cvssMetricV30, metrics?.cvssMetricV2];
  for (const group of groups) {
    const data = group?.find((metric) => metric.cvssData?.baseScore !== undefined)?.cvssData;
    if (data?.baseScore !== undefined) {
      return {
        score: data.baseScore,
        severity: data.baseSeverity ?? severityFromScore(data.baseScore),
        vector: data.vectorString ?? null,
      };
    }
  }
  return { score: null, severity: null, vector: null };
}

function pickEnglish(values?: NvdLangValue[]): string | null {
  return values?.find((value) => value.lang === 'en')?.value ?? values?.[0]?.value ?? null;
}

function parseYear(cveId: string): number {
  const match = /^CVE-(\d{4})-/.exec(cveId);
  return match ? Number(match[1]) : 0;
}

/**
 * NVD repeats the same CPE match across many configuration nodes, so a single
 * CVE can yield hundreds of identical tuples (CVE-2018-18013 produced 907
 * copies of one row). Without collapsing them the ingest is not idempotent and
 * `cpes` inflates on every run, so dedupe on the full identity tuple here and
 * let the DB unique index in `CpeEntity` act as the hard guarantee.
 */
function extractCpes(configurations?: NvdCve['configurations']): CpeRow[] {
  const rows: CpeRow[] = [];
  const seen = new Set<string>();

  for (const configuration of configurations ?? []) {
    for (const node of configuration.nodes ?? []) {
      for (const match of node.cpeMatch ?? []) {
        const parts = match.criteria.split(':');
        if (parts.length < 6 || parts[1] !== '2.3') {
          continue;
        }
        const row: CpeRow = {
          part: parts[2] ?? 'a',
          vendor: unescape(parts[3] ?? ''),
          product: unescape(parts[4] ?? ''),
          version: unescape(parts[5] ?? ''),
          versionStartIncluding: match.versionStartIncluding ?? null,
          versionStartExcluding: match.versionStartExcluding ?? null,
          versionEndIncluding: match.versionEndIncluding ?? null,
          versionEndExcluding: match.versionEndExcluding ?? null,
          vulnerable: match.vulnerable,
        };
        const key = cpeIdentity(row);
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
        rows.push(row);
      }
    }
  }
  return rows;
}

/**
 * Collapses a list of field values into a single collision-resistant identity
 * string. Uses U+0000 as separator because it cannot appear in CPE criteria or
 * in a reference URL, so ("ab", "c") and ("a", "bc") stay distinct.
 */
function identityOf(fields: string[]): string {
  return createHash('sha256').update(fields.join('\u0000')).digest('hex');
}

/** Full-column identity of a CPE row. Mirrors the `cpes` unique index. */
export function cpeIdentity(row: {
  part?: string | null;
  vendor?: string | null;
  product?: string | null;
  version?: string | null;
  versionStartIncluding?: string | null;
  versionStartExcluding?: string | null;
  versionEndIncluding?: string | null;
  versionEndExcluding?: string | null;
  vulnerable?: boolean | null;
}): string {
  return identityOf([
    row.part ?? '',
    row.vendor ?? '',
    row.product ?? '',
    row.version ?? '',
    row.versionStartIncluding ?? '',
    row.versionStartExcluding ?? '',
    row.versionEndIncluding ?? '',
    row.versionEndExcluding ?? '',
    row.vulnerable == null ? '' : String(row.vulnerable),
  ]);
}

/**
 * Identity of a reference row, matching the `references` unique index on
 * (cveId, dedupKey). `source` is part of the identity because one URL is often
 * tagged by both the vendor feed and nvd@nist.gov.
 */
export function referenceIdentity(row: { url?: string | null; source?: string | null }): string {
  return identityOf([row.source ?? '', row.url ?? '']);
}

/**
 * References are keyed by (url, source). The same URL legitimately appears under
 * several sources (vendor feed + nvd@nist.gov), so `url` alone is NOT an
 * identity key -- only exact (url, source) repeats are collapsed.
 */
function extractReferences(references?: NvdCve['references']): RefRow[] {
  const rows: RefRow[] = [];
  const seen = new Set<string>();

  for (const reference of references ?? []) {
    if (!reference.url) {
      continue;
    }
    const source = reference.source ?? null;
    const key = referenceIdentity({ url: reference.url, source });
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    rows.push({
      url: reference.url,
      source,
      tags: reference.tags && reference.tags.length > 0 ? reference.tags : null,
    });
  }
  return rows;
}

function unescape(value: string): string {
  return value.replace(/\\\\/g, '\\').replace(/\\:/g, ':');
}