/**
 * Turns an integration event into the human parts of an email.
 *
 * A raw event name (`asset.created`) and a raw JSON payload are accurate but unreadable
 * in an inbox. This module owns the translation: a real title, one sentence of context,
 * a badge, and the handful of fields that matter for that event. The template then only
 * decides how those parts look.
 */
export type EmailTone = 'critical' | 'high' | 'medium' | 'low' | 'neutral';

export interface EmailFact {
  label: string;
  value: string;
  mono?: boolean;
  tone?: EmailTone;
}

export interface EmailEventView {
  title: string;
  summary: string;
  badge: { text: string; tone: EmailTone } | null;
  facts: EmailFact[];
  /** Full advisory description, rendered as its own block when present. */
  description?: string | null;
  /** Affected products as CPE 2.3 strings, rendered as their own block. */
  cpes?: string[];
  cpeCount?: number | null;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** ISO timestamps are precise and unreadable; a mail reader gets a UTC stamp. */
export function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

const TONE_COLORS: Record<EmailTone, string> = {
  critical: '#b02a33',
  high: '#a4531a',
  medium: '#8a5a06',
  low: '#5a6b80',
  neutral: '#5a6b80',
};

function text(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const rendered = String(value).trim();
  return rendered ? rendered : null;
}

function list(value: unknown): string | null {
  if (!Array.isArray(value) || !value.length) return null;
  return value.map((item) => String(item)).join(', ');
}

function severityTone(severity: string | null): EmailTone {
  const value = (severity ?? '').toLowerCase();
  if (value === 'critical') return 'critical';
  if (value === 'high') return 'high';
  if (value === 'medium' || value === 'moderate') return 'medium';
  if (value === 'low' || value === 'info') return 'low';
  return 'neutral';
}

function titleize(event: string): string {
  return event
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function advisoryFacts(data: Record<string, unknown>): EmailFact[] {
  const severity = text(data.severity);
  const cvss = text(data.cvssScore);
  const facts: EmailFact[] = [];
  if (severity) {
    facts.push({ label: 'Severity', value: titleize(severity), tone: severityTone(severity) });
  }
  if (cvss) {
    facts.push({
      label: 'CVSS',
      value: cvss,
      mono: true,
      tone: severity ? severityTone(severity) : undefined,
    });
  }
  return facts;
}

/** Detected technology that produced the match, when the event carried it. */
function findingTechnologyFacts(data: Record<string, unknown>): EmailFact[] {
  const technology = text(data.technology);
  const vendor = text(data.technologyVendor);
  const product = text(data.technologyProduct);
  const version = text(data.technologyVersion);
  const confidence = text(data.confidence);
  const certainty = text(data.certainty);
  const facts: EmailFact[] = [];
  if (technology) facts.push({ label: 'Technology', value: technology });
  if (vendor) facts.push({ label: 'Vendor', value: vendor, mono: true });
  if (product) facts.push({ label: 'Product', value: product, mono: true });
  if (version) facts.push({ label: 'Version', value: version, mono: true });
  else if (technology || product) facts.push({ label: 'Version', value: 'Not set' });
  if (confidence) facts.push({ label: 'Confidence', value: titleize(confidence) });
  if (certainty) facts.push({ label: 'Certainty', value: titleize(certainty) });
  return facts;
}

export function describeEmailEvent(event: string, payload: unknown): EmailEventView {
  const data = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  const changed = list(data.changedFields);

  switch (event) {
    case 'vulnerability.created': {
      const severity = text(data.severity);
      const cve = text(data.cveId);
      const source = text(data.source);
      const published = text(data.published);
      const cpes = Array.isArray(data.cpes) ? data.cpes.map((cpe) => String(cpe)) : [];
      const cpeCount = typeof data.cpeCount === 'number' ? data.cpeCount : (cpes.length || null);
      return {
        title: cve ? `New advisory: ${cve}` : 'New Vulnerability Published',
        summary: 'A new advisory was published to the vulnerability corpus.',
        badge: severity ? { text: titleize(severity), tone: severityTone(severity) } : { text: 'Advisory', tone: 'neutral' },
        facts: [
          ...(cve ? [{ label: 'CVE', value: cve, mono: true } as EmailFact] : []),
          ...advisoryFacts(data),
          ...(source ? [{ label: 'Source', value: source } as EmailFact] : []),
          ...(published ? [{ label: 'Published', value: formatTimestamp(published) } as EmailFact] : []),
        ],
        description: text(data.description),
        cpes,
        cpeCount,
      };
    }
    case 'vulnerability.updated': {
      const severity = text(data.severity);
      const cve = text(data.cveId);
      const cpes = Array.isArray(data.cpes) ? data.cpes.map((cpe) => String(cpe)) : [];
      const cpeCount = typeof data.cpeCount === 'number' ? data.cpeCount : (cpes.length || null);
      return {
        title: cve ? `Advisory updated: ${cve}` : 'Vulnerability Updated',
        summary: 'An ingestion source changed an advisory already in the corpus.',
        badge: severity ? { text: titleize(severity), tone: severityTone(severity) } : { text: 'Advisory', tone: 'neutral' },
        facts: [
          ...(cve ? [{ label: 'CVE', value: cve, mono: true } as EmailFact] : []),
          ...advisoryFacts(data),
        ],
        description: text(data.description),
        cpes,
        cpeCount,
      };
    }
    case 'asset.created':
      return {
        title: text(data.name) ? `New asset: ${text(data.name)}` : 'New Asset Created',
        summary: 'A new asset joined the inventory and is ready to be scanned.',
        badge: { text: 'Asset', tone: 'neutral' },
        facts: [
          ...(text(data.name) ? [{ label: 'Asset', value: String(text(data.name)) } as EmailFact] : []),
          ...(text(data.assetId) ? [{ label: 'Asset ID', value: String(text(data.assetId)), mono: true } as EmailFact] : []),
          ...(text(data.status) ? [{ label: 'Status', value: titleize(String(text(data.status))) } as EmailFact] : []),
          ...(text(data.criticality) ? [{ label: 'Criticality', value: titleize(String(text(data.criticality))) } as EmailFact] : []),
        ],
      };
    case 'asset.updated':
      return {
        title: text(data.name) ? `Asset updated: ${text(data.name)}` : 'Asset Updated',
        summary: 'Inventory fields or the lifecycle state of an asset changed.',
        badge: { text: 'Asset', tone: 'neutral' },
        facts: [
          ...(text(data.name) ? [{ label: 'Asset', value: String(text(data.name)) } as EmailFact] : []),
          ...(text(data.status) ? [{ label: 'Status', value: titleize(String(text(data.status))) } as EmailFact] : []),
          ...(changed ? [{ label: 'Changed', value: changed } as EmailFact] : []),
        ],
      };
    case 'asset.deleted':
      return {
        title: text(data.name) ? `Asset removed: ${text(data.name)}` : 'Asset Removed',
        summary: 'An asset was permanently removed from the inventory. Suspension is an update, not a removal.',
        badge: { text: 'Asset', tone: 'neutral' },
        facts: [
          ...(text(data.name) ? [{ label: 'Asset', value: String(text(data.name)) } as EmailFact] : []),
          ...(text(data.assetId) ? [{ label: 'Asset ID', value: String(text(data.assetId)), mono: true } as EmailFact] : []),
          ...(text(data.criticality) ? [{ label: 'Criticality', value: titleize(String(text(data.criticality))) } as EmailFact] : []),
        ],
      };
    case 'finding.created': {
      const assetName = text(data.assetName);
      const cve = text(data.cveId);
      const severity = text(data.severity);
      const technology = text(data.technology);
      return {
        title: assetName && cve
          ? `${cve} on ${assetName}`
          : assetName
            ? `New finding on ${assetName}`
            : cve
              ? `New finding: ${cve}`
              : text(data.assetId)
                ? `New finding on asset #${data.assetId}`
                : 'New Finding',
        summary: assetName && cve && technology
          ? `${technology} on ${assetName} matched ${cve}. Review the finding and confirm the exposure.`
          : assetName && cve
            ? `A vulnerable version was matched on ${assetName} for ${cve}. Review the finding and confirm the exposure.`
            : 'A detected version matched a known vulnerable range. Review the finding and confirm the exposure.',
        badge: severity
          ? { text: titleize(severity), tone: severityTone(severity) }
          : { text: 'Finding', tone: 'high' },
        facts: [
          ...(assetName ? [{ label: 'Asset', value: assetName } as EmailFact] : []),
          ...(text(data.assetUrl) ? [{ label: 'URL', value: String(text(data.assetUrl)), mono: true } as EmailFact] : []),
          ...(cve ? [{ label: 'CVE', value: cve, mono: true } as EmailFact] : []),
          ...findingTechnologyFacts(data),
          ...advisoryFacts(data),
          ...(text(data.status) ? [{ label: 'Status', value: titleize(String(text(data.status))) } as EmailFact] : []),
          ...(text(data.findingId) ? [{ label: 'Finding', value: String(text(data.findingId)), mono: true } as EmailFact] : []),
          ...(!assetName && text(data.assetId)
            ? [{ label: 'Asset ID', value: String(text(data.assetId)), mono: true } as EmailFact]
            : []),
        ],
      };
    }
    case 'finding.updated': {
      const assetName = text(data.assetName);
      const cve = text(data.cveId);
      const severity = text(data.severity);
      return {
        title: assetName && cve
          ? `Updated: ${cve} on ${assetName}`
          : text(data.findingId)
            ? `Finding #${data.findingId} updated`
            : 'Finding Updated',
        summary: 'A finding changed triage status or notes.',
        badge: severity
          ? { text: titleize(severity), tone: severityTone(severity) }
          : { text: 'Finding', tone: 'neutral' },
        facts: [
          ...(assetName ? [{ label: 'Asset', value: assetName } as EmailFact] : []),
          ...(cve ? [{ label: 'CVE', value: cve, mono: true } as EmailFact] : []),
          ...findingTechnologyFacts(data),
          ...(text(data.findingId) ? [{ label: 'Finding', value: String(text(data.findingId)), mono: true } as EmailFact] : []),
          ...(text(data.assetId) ? [{ label: 'Asset ID', value: String(text(data.assetId)), mono: true } as EmailFact] : []),
          ...(text(data.status) ? [{ label: 'Status', value: titleize(String(text(data.status))) } as EmailFact] : []),
          ...(changed ? [{ label: 'Changed', value: changed } as EmailFact] : []),
        ],
      };
    }
    case 'finding.deleted': {
      const assetName = text(data.assetName);
      const cve = text(data.cveId);
      return {
        title: assetName && cve
          ? `Closed: ${cve} on ${assetName}`
          : text(data.findingId)
            ? `Finding #${data.findingId} closed`
            : 'Finding Closed',
        summary: 'A match no longer applies, so the stale finding was removed.',
        badge: { text: 'Closed', tone: 'neutral' },
        facts: [
          ...(assetName ? [{ label: 'Asset', value: assetName } as EmailFact] : []),
          ...(cve ? [{ label: 'CVE', value: cve, mono: true } as EmailFact] : []),
          ...findingTechnologyFacts(data),
          ...(text(data.findingId) ? [{ label: 'Finding', value: String(text(data.findingId)), mono: true } as EmailFact] : []),
          ...(text(data.assetId) ? [{ label: 'Asset ID', value: String(text(data.assetId)), mono: true } as EmailFact] : []),
        ],
      };
    }
    case 'sync.started':
    case 'sync.succeeded':
    case 'sync.failed': {
      const failed = event === 'sync.failed';
      return {
        title: failed ? 'Synchronization Failed' : event === 'sync.succeeded' ? 'Synchronization Completed' : 'Synchronization Started',
        summary: failed
          ? 'An ingestion run stopped before it finished. The corpus keeps its previous state.'
          : event === 'sync.succeeded'
            ? 'An ingestion run finished and its records are committed.'
            : 'An ingestion run started against an external source.',
        badge: { text: 'Sync', tone: failed ? 'critical' : 'neutral' },
        facts: [
          ...(text(data.source) ? [{ label: 'Source', value: String(text(data.source)) } as EmailFact] : []),
          ...(text(data.kind) ? [{ label: 'Kind', value: String(text(data.kind)) } as EmailFact] : []),
          ...(text(data.status) ? [{ label: 'Status', value: titleize(String(text(data.status))) } as EmailFact] : []),
          ...(text(data.processed) ? [{ label: 'Processed', value: String(text(data.processed)), mono: true } as EmailFact] : []),
          ...(text(data.added) ? [{ label: 'Added', value: String(text(data.added)), mono: true } as EmailFact] : []),
          ...(text(data.updated) ? [{ label: 'Updated', value: String(text(data.updated)), mono: true } as EmailFact] : []),
        ],
      };
    }
    case 'auth.login':
      return {
        title: text(data.username) ? `Signed in: ${data.username}` : 'User Signed In',
        summary: 'A successful authentication. No token or session is included in this message.',
        badge: { text: 'Auth', tone: 'neutral' },
        facts: [
          ...(text(data.username) ? [{ label: 'User', value: String(data.username), mono: true } as EmailFact] : []),
          ...(text(data.role) ? [{ label: 'Role', value: titleize(String(data.role)) } as EmailFact] : []),
          ...(text(data.userId) ? [{ label: 'User ID', value: String(data.userId), mono: true } as EmailFact] : []),
        ],
      };
    case 'user.created':
      return {
        title: text(data.username) ? `New user: ${data.username}` : 'New User Created',
        summary: 'An operator created an account.',
        badge: { text: 'User', tone: 'neutral' },
        facts: [
          ...(text(data.username) ? [{ label: 'User', value: String(data.username), mono: true } as EmailFact] : []),
          ...(text(data.role) ? [{ label: 'Role', value: titleize(String(data.role)) } as EmailFact] : []),
          ...(text(data.userId) ? [{ label: 'User ID', value: String(data.userId), mono: true } as EmailFact] : []),
          ...(data.isActive === false ? [{ label: 'Active', value: 'No' } as EmailFact] : []),
        ],
      };
    case 'corpus.changed':
      return {
        title: 'Vulnerability Corpus Updated',
        summary: 'An ingestion source wrote vulnerability records; matching will run against them.',
        badge: { text: 'Corpus', tone: 'neutral' },
        facts: [
          ...(text(data.processed) ? [{ label: 'Records', value: String(data.processed), mono: true } as EmailFact] : []),
          ...(text(data.source) ? [{ label: 'Source', value: String(data.source) } as EmailFact] : []),
        ],
      };
    case 'integration.test':
      return {
        title: 'Integration channel test',
        summary: 'This confirms the department email channel can leave Xeander through the configured SMTP relay.',
        badge: { text: 'Test', tone: 'neutral' },
        facts: [
          { label: 'Channel', value: 'Email' },
          { label: 'Event', value: 'integration.test', mono: true },
          ...(text(data.note) ? [{ label: 'Note', value: String(text(data.note)) } as EmailFact] : []),
        ],
      };
    default:
      return {
        title: titleize(event),
        summary: 'A committed change was recorded and delivered to this subscription.',
        badge: { text: 'Event', tone: 'neutral' },
        facts: [{ label: 'Event', value: event, mono: true }],
      };
  }
}

/** Renders the badge pill shown in the header. */
export function renderBadge(badge: EmailEventView['badge']): string {
  if (!badge) return '';
  const color = TONE_COLORS[badge.tone];
  return `<span style="display:inline-block;background:${color};color:#ffffff;font-family:Consolas,Menlo,monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;padding:4px 10px;border-radius:999px;">${escapeHtml(badge.text)}</span>`;
}

/** Renders the fact rows for the template's table, without the table wrapper. */
export function renderFacts(facts: EmailFact[]): string {
  if (!facts.length) return '';
  return facts.map((fact, index) => {
    const last = index === facts.length - 1;
    const border = last ? '' : 'border-bottom:1px solid #dde5ef;';
    const valueColor = fact.tone ? TONE_COLORS[fact.tone] : '#0d2544';
    const mono = fact.mono ? 'font-family:Consolas,Menlo,monospace;font-size:12px;' : 'font-weight:600;';
    return `<tr><td style="padding:11px 0;${border}color:#5a6b80;width:38%;">${escapeHtml(fact.label)}</td><td align="right" style="padding:11px 0;${border}${mono}color:${valueColor};">${escapeHtml(fact.value)}</td></tr>`;
  }).join('');
}

/** Full description as paragraphs; empty when the advisory has none. */
export function renderDescriptionBlock(description: string | null | undefined): string {
  const value = (description ?? '').trim();
  if (!value) return '';
  const paragraphs = escapeHtml(value)
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((para) => `<p style="margin:0 0 12px;font-size:13.5px;line-height:1.65;color:#2a3f5c;">${para.replace(/\n/g, '<br>')}</p>`)
    .join('');
  return `<div style="margin:0 0 22px;">
    <div style="font-family:Consolas,Menlo,monospace;font-size:10px;letter-spacing:.13em;text-transform:uppercase;color:#5a6b80;margin-bottom:8px;">Description</div>
    ${paragraphs}
  </div>`;
}

/** Affected products, one CPE per line, with a count when the payload was capped. */
export function renderCpesBlock(cpes: string[] | undefined, cpeCount: number | null | undefined): string {
  const list = Array.isArray(cpes) ? cpes.filter(Boolean) : [];
  if (!list.length) return '';
  const total = cpeCount && cpeCount > list.length ? cpeCount : list.length;
  const more = total > list.length
    ? `<div style="margin-top:8px;font-size:11px;color:#5a6b80;">…and ${total - list.length} more affected-product entries.</div>`
    : '';
  const lines = list.map((cpe) => `<div>${escapeHtml(cpe)}</div>`).join('');
  return `<div style="margin:18px 0 22px;">
    <div style="font-family:Consolas,Menlo,monospace;font-size:10px;letter-spacing:.13em;text-transform:uppercase;color:#5a6b80;margin-bottom:8px;">Affected products (${total})</div>
    <div style="background:#f6f8fb;border:1px solid #dde5ef;border-radius:6px;padding:12px;font-family:Consolas,Menlo,monospace;font-size:11px;line-height:1.6;color:#0d2544;word-break:break-all;">${lines}</div>
    ${more}
  </div>`;
}
