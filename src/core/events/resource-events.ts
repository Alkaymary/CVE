import type { AssetEntity } from '../entities/asset.entity';
import type { AssetVulnEntity } from '../entities/asset-vuln.entity';
import type { CveEntity } from '../entities/cve.entity';

export const VULNERABILITY_CREATED = 'vulnerability.created';
export const VULNERABILITY_UPDATED = 'vulnerability.updated';
export const ASSET_CREATED = 'asset.created';
export const ASSET_UPDATED = 'asset.updated';
export const ASSET_DELETED = 'asset.deleted';
export const FINDING_CREATED = 'finding.created';
export const FINDING_UPDATED = 'finding.updated';
export const FINDING_DELETED = 'finding.deleted';

/** Resource mutations that delivery bridges into the transactional outbox. */
export const RESOURCE_CRUD_EVENTS = [
  VULNERABILITY_CREATED,
  VULNERABILITY_UPDATED,
  ASSET_CREATED,
  ASSET_UPDATED,
  ASSET_DELETED,
  FINDING_CREATED,
  FINDING_UPDATED,
  FINDING_DELETED,
] as const;

export type VulnerabilityEventSource = 'nvd' | 'cvefeed' | 'redhat' | 'manual';

/** Structural view of one affected-product entry; satisfied by CpeEntity and NVD mapper rows alike. */
export interface CpeVersionRange {
  part: string;
  vendor: string;
  product: string;
  version: string | null;
  versionStartIncluding: string | null;
  versionStartExcluding: string | null;
  versionEndIncluding: string | null;
  versionEndExcluding: string | null;
}

export interface VulnerabilityEventPayload {
  vulnerabilityId: number;
  cveId: string;
  severity: string | null;
  description: string | null;
  source: VulnerabilityEventSource;
  cvssScore: number | null;
  /** ISO 8601 UTC publication time of the advisory. */
  published: string | null;
  /**
   * Bounded, human-readable summary of the affected products from the NVD
   * configurations, formatted as CPE 2.3 strings with version ranges in parentheses.
   * Capped at CPE_SUMMARY_LIMIT entries (50, enough for a full email list). Present only when the source provides CPE
   * data (currently NVD); cvefeed and redhat feeds carry none.
   */
  cpes?: string[];
  /** Total number of affected-product entries before the cap. */
  cpeCount?: number;
}

/** How many affected-product lines an event payload carries before the cap. */
export const CPE_SUMMARY_LIMIT = 50;

/**
 * Render one affected-product entry as a short CPE 2.3 string. Version ranges are
 * annotated in parentheses; they are what the matching engine actually consumes, so
 * dropping them would make the summary misleading for versionless entries.
 */
export function formatCpeEntry(row: CpeVersionRange): string {
  const version = row.version ?? '*';
  let line = `cpe:2.3:${row.part}:${row.vendor}:${row.product}:${version}`;
  if (row.version === null) {
    const bounds = [
      row.versionStartIncluding && `>= ${row.versionStartIncluding}`,
      row.versionStartExcluding && `> ${row.versionStartExcluding}`,
      row.versionEndIncluding && `<= ${row.versionEndIncluding}`,
      row.versionEndExcluding && `< ${row.versionEndExcluding}`,
    ].filter((bound): bound is string => Boolean(bound)).join(', ');
    if (bounds) {
      line += ` (${bounds})`;
    }
  }
  return line;
}

export function summarizeCpes(rows: readonly CpeVersionRange[]): string[] {
  return rows.slice(0, CPE_SUMMARY_LIMIT).map(formatCpeEntry);
}

export interface AssetEventPayload {
  assetId: number;
  name: string;
  status: AssetEntity['status'];
  criticality: string;
}

export interface AssetUpdatedEventPayload extends AssetEventPayload {
  changedFields: string[];
}

export interface FindingEventPayload {
  findingId: number;
  assetId: number;
  vulnerabilityId: number;
  status: AssetVulnEntity['status'];
  /** Notification enrichment; absent on older queued events. */
  assetName?: string | null;
  assetUrl?: string | null;
  cveId?: string | null;
  severity?: string | null;
  cvssScore?: number | null;
  /** Detected technology that produced the match, when it can be named. */
  technology?: string | null;
  technologyVendor?: string | null;
  technologyProduct?: string | null;
  technologyVersion?: string | null;
  /** Detection confidence (`certain` / `tentative`). */
  confidence?: string | null;
  /** Version-match certainty (`confirmed` / `possible`). */
  certainty?: string | null;
}

export interface FindingEventExtras {
  assetName?: string | null;
  assetUrl?: string | null;
  cveId?: string | null;
  severity?: string | null;
  cvssScore?: number | null;
  technology?: string | null;
  technologyVendor?: string | null;
  technologyProduct?: string | null;
  technologyVersion?: string | null;
  confidence?: string | null;
  certainty?: string | null;
}

export interface FindingUpdatedEventPayload extends FindingEventPayload {
  changedFields: string[];
}

/** Explicit public DTOs keep TypeORM entities and relations out of webhook payloads. */
export function toVulnerabilityEvent(
  row: CveEntity,
  source: VulnerabilityEventSource,
  cpes?: readonly CpeVersionRange[],
): VulnerabilityEventPayload {
  return {
    vulnerabilityId: row.id,
    cveId: row.cveId,
    severity: row.severity,
    description: row.description ?? null,
    source,
    cvssScore: row.cvssScore ?? null,
    published: row.published ? row.published.toISOString() : null,
    ...(cpes ? { cpes: summarizeCpes(cpes), cpeCount: cpes.length } : {}),
  };
}

export function toAssetEvent(row: AssetEntity): AssetEventPayload {
  return {
    assetId: row.id,
    name: row.name,
    status: row.status,
    criticality: row.criticality,
  };
}

export function toFindingEvent(
  row: AssetVulnEntity,
  extras: FindingEventExtras = {},
): FindingEventPayload {
  return {
    findingId: row.id,
    assetId: row.assetId,
    vulnerabilityId: row.cveId,
    status: row.status,
    ...(extras.assetName !== undefined ? { assetName: extras.assetName } : {}),
    ...(extras.assetUrl !== undefined ? { assetUrl: extras.assetUrl } : {}),
    ...(extras.cveId !== undefined ? { cveId: extras.cveId } : {}),
    ...(extras.severity !== undefined ? { severity: extras.severity } : {}),
    ...(extras.cvssScore !== undefined ? { cvssScore: extras.cvssScore } : {}),
    ...(extras.technology !== undefined ? { technology: extras.technology } : {}),
    ...(extras.technologyVendor !== undefined ? { technologyVendor: extras.technologyVendor } : {}),
    ...(extras.technologyProduct !== undefined ? { technologyProduct: extras.technologyProduct } : {}),
    ...(extras.technologyVersion !== undefined ? { technologyVersion: extras.technologyVersion } : {}),
    ...(extras.confidence !== undefined ? { confidence: extras.confidence } : {}),
    ...(extras.certainty !== undefined ? { certainty: extras.certainty } : {}),
  };
}
