export interface VersionedCpe {
  version: string | null;
  versionStartIncluding: string | null;
  versionStartExcluding: string | null;
  versionEndIncluding: string | null;
  versionEndExcluding: string | null;
}

function parseVersion(value: string): number[] {
  return String(value)
    .split(/[^0-9]+/)
    .filter((part) => part !== '')
    .map(Number);
}

export function compareVersions(a: string, b: string): number {
  const left = parseVersion(a);
  const right = parseVersion(b);
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i += 1) {
    const x = left[i] ?? 0;
    const y = right[i] ?? 0;
    if (x !== y) {
      return x < y ? -1 : 1;
    }
  }
  return 0;
}

function hasDigits(value: string | null): value is string {
  return value != null && /\d/.test(value);
}

export function versionMatches(row: VersionedCpe, version?: string | null): boolean {
  if (!version) {
    return true;
  }
  const hasBounds =
    hasDigits(row.versionStartIncluding) ||
    hasDigits(row.versionStartExcluding) ||
    hasDigits(row.versionEndIncluding) ||
    hasDigits(row.versionEndExcluding);

  if (hasBounds) {
    if (hasDigits(row.versionStartIncluding) && compareVersions(version, row.versionStartIncluding) < 0) {
      return false;
    }
    if (hasDigits(row.versionStartExcluding) && compareVersions(version, row.versionStartExcluding) <= 0) {
      return false;
    }
    if (hasDigits(row.versionEndIncluding) && compareVersions(version, row.versionEndIncluding) > 0) {
      return false;
    }
    if (hasDigits(row.versionEndExcluding) && compareVersions(version, row.versionEndExcluding) >= 0) {
      return false;
    }
    return true;
  }

  const cpeVersion = row.version;
  // CPE 2.3 separates ANY from NA. `*` says the whole product is affected, so a
  // bounded match is correct; `-` says the version does not apply, and treating
  // it as "any version" confirmed PHP 8.3.36 against three 2007 CVEs whose CPE
  // carries no version at all. NA is absence of evidence, not evidence of any
  // version (ADR-0021).
  if (cpeVersion === '-') {
    return false;
  }
  if (!cpeVersion || cpeVersion === '*') {
    return true;
  }
  return compareVersions(version, cpeVersion) === 0;
}

export function parseTechQuery(input: string): { name: string; version: string | null } {
  const trimmed = input.trim();
  const match = /^(.*?)[\s@]*v?(\d+(?:\.\d+){1,})\s*$/.exec(trimmed);
  if (match && match[1] && match[1].trim().length >= 2) {
    return { name: match[1].trim(), version: match[2] };
  }
  return { name: trimmed, version: null };
}
