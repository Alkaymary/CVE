/**
 * The message a project owner receives when new findings land.
 *
 * Kept separate from the delivery service so the exact wording, the escaping,
 * and the fields it carries can be tested without a database or an SMTP server.
 * The owner asked to see where the problem is, so every entry names the asset,
 * its address, the component that is affected, the version that matched, and
 * the advisory product that made the match.
 */
export interface ProjectAlertItem {
  findingId: number;
  cveId: string;
  severity: string;
  assetId: number;
  assetName: string;
  assetUrl: string | null;
  /** The detected technology on the asset, when the match could name one. */
  component: string | null;
  /** The detected version, when the technology reports one. */
  version: string | null;
  /** The advisory's CPE product that matched, when the corpus names one. */
  product: string | null;
}

export interface ProjectAlertMessageInput {
  projectName: string;
  projectKey: string;
  /** Every new finding across the whole batch, not only the ones shown. */
  total: number;
  /** The entries, already sorted by severity. */
  items: ProjectAlertItem[];
  /** How many entries the message carries. */
  limit?: number;
}

export interface ProjectAlertMessage {
  subject: string;
  text: string;
  html: string;
}

/** The alert carries a digest, not the whole corpus. */
export const MAX_ALERT_ITEMS = 25;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** The affected part of the entry: the detected component and version. */
function affectedOf(item: ProjectAlertItem): string {
  if (!item.component) return 'component not detected';
  // The version is what makes a finding actionable, so say when it is unknown
  // instead of leaving the reader to guess why the advisory matched.
  return item.version ? `${item.component} ${item.version}` : `${item.component} (version not detected)`;
}

/** One line of the digest: where, what is affected, which advisory. */
export function describeItem(item: ProjectAlertItem): string {
  const where = item.assetUrl ? ` (${item.assetUrl})` : '';
  const product = item.product ? `advisory product ${item.product}` : 'advisory product not named';
  return [
    `- ${item.assetName}${where}`,
    affectedOf(item),
    product,
    item.cveId,
    item.severity,
  ].join(' · ');
}

export function buildProjectAlertMessage(input: ProjectAlertMessageInput): ProjectAlertMessage {
  const limit = input.limit ?? MAX_ALERT_ITEMS;
  const shown = input.items.slice(0, limit);
  const assetCount = new Set(input.items.map((item) => item.assetId)).size;
  const hidden = input.total - shown.length;
  const subject = `${input.total} new finding(s) on ${input.projectName}`;
  const text = [
    `New findings on the assets of ${input.projectName} (${input.projectKey}).`,
    '',
    `${input.total} new finding(s) across ${assetCount} asset(s).`,
    ...shown.map(describeItem),
    ...(hidden > 0 ? [`... and ${hidden} more.`] : []),
    '',
    'Open the Findings tab of the project to review them.',
  ].join('\n');

  const rows = shown.map((item) => {
    const where = item.assetUrl
      ? ` <a href="${escapeHtml(item.assetUrl)}">${escapeHtml(item.assetUrl)}</a>`
      : '';
    const product = item.product
      ? `advisory product ${escapeHtml(item.product)}`
      : 'advisory product not named';
    return `<li>${escapeHtml(item.assetName)}${where} · ${escapeHtml(affectedOf(item))} · ${product} · <code>${escapeHtml(item.cveId)}</code> · ${escapeHtml(item.severity)}</li>`;
  }).join('');

  const html = `<p><strong>${escapeHtml(input.projectName)} (${escapeHtml(input.projectKey)})</strong></p>
      <p>${input.total} new finding(s) across ${assetCount} asset(s).</p>
      <ul>${rows}</ul>
      ${hidden > 0 ? `<p>...and ${hidden} more.</p>` : ''}
      <p>Open the Findings tab of the project to review them.</p>`;

  return { subject, text, html };
}
