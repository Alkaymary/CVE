/**
 * Detected technologies, grouped per asset, and the version gaps they carry.
 *
 * The report prints one block per asset, so it needs the raw rows rather than
 * the aggregated footprint. Both helpers are pure: the version rule lives here
 * so the PDF, the DOCX and the tests cannot describe "missing" differently.
 */

export interface AssetTechnology {
  assetId: number;
  vendor: string;
  product: string;
  version: string | null;
}

/**
 * A version is evidence only when the detector actually reported one. An empty
 * or whitespace value is a gap, never a wildcard: the platform cannot confirm
 * or exclude an advisory from a product name alone.
 */
export function hasVersion(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Groups rows by asset, keeping the order the query returned inside each asset. */
export function groupTechnologiesByAsset(
  rows: readonly AssetTechnology[],
): Map<number, AssetTechnology[]> {
  const grouped = new Map<number, AssetTechnology[]>();
  for (const row of rows) {
    const list = grouped.get(row.assetId);
    if (list) list.push(row);
    else grouped.set(row.assetId, [row]);
  }
  return grouped;
}

/** Every technology whose version is unknown, in the order it was detected. */
export function versionGaps(
  rows: readonly AssetTechnology[],
): AssetTechnology[] {
  return rows.filter((row) => !hasVersion(row.version));
}

/** Case-insensitive unique product names, so one gap is named once. */
export function gapProductNames(rows: readonly AssetTechnology[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const row of versionGaps(rows)) {
    const name = row.product.trim() || row.vendor.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}
