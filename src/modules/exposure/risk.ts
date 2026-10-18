/**
 * Pure risk-scoring primitives for exposure management.
 *
 * No database, no Nest, no clock access beyond an injected `now`, so the
 * scoring rules stay unit-testable and deterministic.
 *
 * Model (documented in docs/adr/0001-exposure-scoring-model.md):
 *   finding weight = severity x certainty x criticality x status x recency
 *   priority (0-100) = weight normalised against the theoretical maximum
 *   exposure score (0-1000) = saturating curve over the sum of weights
 */

export type SeverityBand = 'critical' | 'high' | 'medium' | 'low' | 'none';
export type RiskBand = 'critical' | 'high' | 'medium' | 'low' | 'minimal';
export type FindingStatus = 'open' | 'triaged' | 'mitigated' | 'closed';
export type AssetCriticality = 'critical' | 'high' | 'medium' | 'low';

/** Severity base weight, mirroring the asset assessment scale. */
export const SEVERITY_BASE: Record<SeverityBand, number> = {
  critical: 10,
  high: 7,
  medium: 4,
  low: 1,
  none: 0,
};

/** A version-confirmed match is real exposure; an unverified one is a lead. */
export const CERTAINTY_FACTOR = { confirmed: 1, possible: 0.4 } as const;

/** Business importance of the affected asset. */
export const CRITICALITY_FACTOR: Record<AssetCriticality, number> = {
  critical: 1.5,
  high: 1.25,
  medium: 1,
  low: 0.75,
};

/** Remediation effort that already happened discounts remaining risk. */
export const STATUS_FACTOR: Record<FindingStatus, number> = {
  open: 1,
  triaged: 0.7,
  mitigated: 0,
  closed: 0,
};

const RECENT_WINDOW_DAYS = 30;
const AGED_WINDOW_DAYS = 180;

const MS_PER_DAY = 86_400_000;

/** Highest weight a single finding can reach: critical + confirmed + critical asset + brand new. */
export const MAX_FINDING_WEIGHT =
  SEVERITY_BASE.critical * CERTAINTY_FACTOR.confirmed * CRITICALITY_FACTOR.critical * STATUS_FACTOR.open * 1.15;

export function severityBand(severity: string | null | undefined, cvssScore: number | null | undefined): SeverityBand {
  const label = severity?.toUpperCase();
  if (label === 'CRITICAL' || label === 'HIGH' || label === 'MEDIUM' || label === 'LOW' || label === 'NONE') {
    if (label === 'NONE') return 'none';
    return label.toLowerCase() as SeverityBand;
  }
  if (cvssScore == null) return 'none';
  if (cvssScore >= 9) return 'critical';
  if (cvssScore >= 7) return 'high';
  if (cvssScore >= 4) return 'medium';
  if (cvssScore > 0) return 'low';
  return 'none';
}

export function normalizeCriticality(value: string | null | undefined): AssetCriticality {
  const key = value?.toLowerCase();
  if (key === 'critical' || key === 'high' || key === 'medium' || key === 'low') return key;
  return 'medium';
}

export function normalizeStatus(value: string | null | undefined): FindingStatus {
  const key = value?.toLowerCase();
  if (key === 'open' || key === 'triaged' || key === 'mitigated' || key === 'closed') return key;
  return 'open';
}

/** Freshly published vulnerabilities carry a small urgency premium. */
export function recencyFactor(published: Date | null | undefined, now: Date): number {
  if (!published) return 0.9;
  const ageDays = (now.getTime() - new Date(published).getTime()) / MS_PER_DAY;
  if (Number.isNaN(ageDays)) return 0.9;
  if (ageDays <= RECENT_WINDOW_DAYS) return 1.15;
  if (ageDays <= AGED_WINDOW_DAYS) return 1;
  return 0.85;
}

export interface FindingRiskInput {
  severity: string | null | undefined;
  cvssScore: number | null | undefined;
  published: Date | null | undefined;
  status: string | null | undefined;
  confirmed: boolean;
  criticality: string | null | undefined;
}

export interface FindingRisk {
  severity: SeverityBand;
  status: FindingStatus;
  weight: number;
  priority: number;
  band: RiskBand;
}

/**
 * Single finding remediation priority, 0-100.
 * Nothing is comparable across findings unless they share the same scoring rules.
 */
export function findingRisk(input: FindingRiskInput, now: Date = new Date()): FindingRisk {
  const severity = severityBand(input.severity, input.cvssScore);
  const status = normalizeStatus(input.status);
  const certainty = input.confirmed ? CERTAINTY_FACTOR.confirmed : CERTAINTY_FACTOR.possible;
  const criticality = CRITICALITY_FACTOR[normalizeCriticality(input.criticality)];
  const recency = recencyFactor(input.published, now);

  const weight = SEVERITY_BASE[severity] * certainty * criticality * STATUS_FACTOR[status] * recency;
  const priority = Math.min(100, Math.round((weight / MAX_FINDING_WEIGHT) * 100));
  return { severity, status, weight, priority, band: priorityBand(priority) };
}

export function priorityBand(priority: number): RiskBand {
  if (priority >= 75) return 'critical';
  if (priority >= 50) return 'high';
  if (priority >= 25) return 'medium';
  if (priority > 0) return 'low';
  return 'minimal';
}

/**
 * Saturating constant that keeps the score interpretable:
 * it approaches 1000 asymptotically instead of letting raw volume dominate.
 */
const EXPOSURE_SATURATION = 120;

export function exposureScore(weights: number[]): number {
  const total = weights.reduce((sum, value) => sum + value, 0);
  if (total <= 0) return 0;
  const score = 1000 * (1 - Math.exp(-total / EXPOSURE_SATURATION));
  return Math.min(1000, Math.round(score));
}

/**
 * Portfolio score = the mean per-asset exposure score of the at-risk assets.
 *
 * An earlier version summed every weight in the estate, which pinned the headline
 * at 1000/1000 as soon as one host had a few dozen findings — the number carried
 * no information. Averaging the per-asset scores answers the question an analyst
 * actually asks: "how bad is a typical exposed host here?", and it stays
 * comparable whether you manage ten hosts or ten thousand, because estates with
 * many clean hosts pull the score down instead of saturating it.
 *
 * 1000 therefore still means "every exposed asset is drowning", but it has to be
 * earned asset by asset rather than by one outlier.
 */
export function meanExposureScore(assetScores: number[]): number {
  if (!assetScores.length) return 0;
  const total = assetScores.reduce((sum, value) => sum + value, 0);
  return Math.min(1000, Math.round(total / assetScores.length));
}

export function exposureBand(score: number): RiskBand {
  if (score >= 700) return 'critical';
  if (score >= 400) return 'high';
  if (score >= 200) return 'medium';
  if (score >= 50) return 'low';
  return 'minimal';
}