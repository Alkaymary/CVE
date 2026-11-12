/**
 * Layer 3 boundary — technology detection and matching.
 *
 * Layer 2 (assets) depends on this contract only. It must not know how detection
 * works, nor how a CVE becomes a finding. Swapping the detector (SSRF-safe fetcher,
 * a scanner, an authenticated probe) or the matcher (version ranges, a vendor feed)
 * must not require touching asset CRUD.
 */

/** What a detector reports for one technology. */
export interface DetectedTech {
  name: string;
  vendor: string;
  product: string;
  version: string | null;
  confidence: 'certain' | 'tentative';
  /** False when the product is known but the CPE is too generic to match on. */
  matchable: boolean;
  icon?: string | null;
}

/** One (vendor, product, version) tuple to match CVEs against. */
export interface TechCriteria {
  vendor?: string | null;
  product?: string | null;
  version?: string | null;
}

/**
 * Detects technologies behind a URL. Implementations may fail; callers must treat
 * a failure as "unknown", never as "no technologies".
 */
export const TECH_DETECTOR = Symbol('TECH_DETECTOR');

export interface TechDetector {
  detect(url: string): Promise<DetectedTech[]>;
  /**
   * Whether detection can run at all. When false, callers should skip the pass
   * with a single clear message instead of failing once per asset.
   */
  isAvailable?(): boolean;
}

/** Outcome of matching one asset against the vulnerability corpus. */
export interface MatchResult {
  /** CVE ids the asset is now matched to (already persisted). */
  cveIds: number[];
  /** Findings removed because they no longer match. */
  pruned: number;
  /** Ids of the findings this run inserted, for the owner alert. */
  addedIds?: number[];
  /** True when the match step could not run; findings were left untouched. */
  skipped: boolean;
  reason?: string;
}

export const TECH_MATCHER = Symbol('TECH_MATCHER');

export interface TechMatcher {
  /**
   * Match a single asset. Never throws for a data problem — a failed match reports
   * `skipped: true` so the caller can surface it instead of losing findings.
   */
  matchAsset(assetId: number): Promise<MatchResult>;
  /** Match every active asset. Individual failures are counted, not fatal. */
  matchAll(): Promise<{ assets: number; skipped: number }>;
  /**
   * Read-only: which CVEs match these criteria. Performs no writes.
   *
   * Layer 2 needs this to separate "certain" from "possible" when scoring and to
   * group findings by technology. Both are read-only presentation concerns, but
   * version-range resolution is matching knowledge — so it crosses the boundary as
   * a contract call rather than Layer 2 reaching for Layer 3's data access.
   */
  findMatchingCveIdsFor(criteria: TechCriteria): Promise<number[]>;
}
