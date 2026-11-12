/**
 * Resolves which detected technology (or asset inventory row) owns a finding.
 *
 * Matching is asset-level and does not persist a techId on the finding, so
 * delivery enrichment re-applies the same claim order used by asset groups:
 * matchable technologies first, then the asset's own vendor/product.
 */

export type FindingCertainty = 'confirmed' | 'possible';

export interface FindingTechnologySource {
  name: string;
  vendor: string;
  product: string;
  version: string | null;
  confidence: string | null;
  /** CVE ids this source positively matched. */
  matchedCveIds: ReadonlySet<number>;
}

export interface FindingTechnologyContext {
  technology: string | null;
  technologyVendor: string | null;
  technologyProduct: string | null;
  technologyVersion: string | null;
  confidence: string | null;
  certainty: FindingCertainty | null;
}

export function emptyFindingTechnology(): FindingTechnologyContext {
  return {
    technology: null,
    technologyVendor: null,
    technologyProduct: null,
    technologyVersion: null,
    confidence: null,
    certainty: null,
  };
}

/** A versioned match is confirmed exposure; an unmatched version is only a lead. */
export function certaintyForVersion(version: string | null | undefined): FindingCertainty {
  return version && version.trim() ? 'confirmed' : 'possible';
}

/**
 * Pick the first source that claims `cveId`. Prefer versioned (confirmed) sources
 * when several claim the same advisory.
 */
export function resolveFindingTechnology(
  cveId: number,
  sources: readonly FindingTechnologySource[],
): FindingTechnologyContext {
  const claimants = sources.filter((source) => source.matchedCveIds.has(cveId));
  if (!claimants.length) {
    return emptyFindingTechnology();
  }
  const preferred = claimants.find((source) => certaintyForVersion(source.version) === 'confirmed')
    ?? claimants[0];
  return {
    technology: preferred.name || preferred.product || null,
    technologyVendor: preferred.vendor || null,
    technologyProduct: preferred.product || null,
    technologyVersion: preferred.version ?? null,
    confidence: preferred.confidence,
    certainty: certaintyForVersion(preferred.version),
  };
}
