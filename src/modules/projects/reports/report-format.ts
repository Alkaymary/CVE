/**
 * Date, number and text helpers shared by the two renderers.
 *
 * Everything is UTC and digits stay Latin in both languages, matching the
 * platform rule that a number is never localised into a different numeral
 * system. A date is printed as `YYYY-MM-DD`, which is unambiguous in an RTL
 * page where a localised month name can reorder around the digits.
 */

/** `YYYY-MM-DD` in UTC; the stable form used in tables and facts. */
export function reportDay(value: Date | string | null | undefined): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

/** `YYYY-MM-DD HH:mm UTC`; used for the generation timestamp only. */
export function reportMoment(value: Date | string | null | undefined): string {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  return `${reportDay(date)} ${hours}:${minutes} UTC`;
}

/**
 * Wraps a run of text in Unicode left-to-right isolates (LRI ... PDI).
 *
 * In an RTL paragraph the bidi algorithm treats the two dates of a range as
 * separate numeric runs and orders them right-to-left, so `2026-10-28 -
 * 2026-11-03` prints as `2026-11-03 - 2026-10-28` and reads as if the window
 * ran backwards. The isolate pins the whole range to left-to-right inside the
 * surrounding direction, in both renderers, without changing the text itself.
 */
const LRI = '\u2066';
const PDI = '\u2069';

/** Pins already-built text to left-to-right inside a possibly RTL paragraph. */
export function reportLtr(value: string): string {
  return `${LRI}${value}${PDI}`;
}

/**
 * Inclusive day range, e.g. `2026-10-05 - 2026-11-03`, forced left-to-right so
 * it stays in reading order on an Arabic page.
 */
export function reportRange(from: Date, to: Date): string {
  return reportLtr(`${reportDay(from)} - ${reportDay(to)}`);
}

/** Rounded percentage, clamped so a bad denominator cannot print 1000%. */
export function reportPercent(part: number, total: number): string {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0) return '0%';
  const value = Math.max(0, Math.min(100, Math.round((part / total) * 100)));
  return `${value}%`;
}

/**
 * Collapses whitespace and keeps a cell to one line. Tables in both renderers
 * assume a cell has no newline; a stored description with one would otherwise
 * break the PDF column widths.
 */
export function reportCell(value: string | null | undefined, fallback: string): string {
  if (value == null) return fallback;
  const text = String(value).replace(/\s+/g, ' ').trim();
  return text ? text : fallback;
}

/** Joins non-empty parts with a middle dot, skipping blanks entirely. */
export function reportJoin(parts: Array<string | null | undefined>, separator = ' | '): string {
  return parts.map((part) => (part == null ? '' : String(part).trim())).filter(Boolean).join(separator);
}

/** Fills `{name}` placeholders; an unknown placeholder is left visible on purpose. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name) => (vars[name] === undefined ? match : String(vars[name])));
}

/** A file name that survives every filesystem: no separators, no spaces. */
export function reportFileSlug(value: string): string {
  return String(value)
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.\-]+|[.\-]+$/g, '')
    .toUpperCase()
    .slice(0, 40) || 'PROJECT';
}
