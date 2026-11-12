import { brandTemplateValues, type EmailBrandContext } from './email-brand';
import {
  describeEmailEvent,
  escapeHtml,
  formatTimestamp,
  renderBadge,
  renderCpesBlock,
  renderDescriptionBlock,
  renderFacts,
} from './email-events';

/**
 * HTML email templates for integration events.
 *
 * A template is operator-authored and trusted; the values injected into it are not.
 * Event names, titles and payloads come from outside, so the HTML side receives escaped
 * values while the subject line receives raw text (escaping entities into a subject
 * would show `&amp;` in the inbox).
 *
 * `{{title}}`, `{{summary}}`, `{{badge}}` and `{{facts}}` are translated per event by
 * `email-events.ts`: the template decides the look, never the wording of an event.
 * `{{departmentName}}` / `{{departmentLogo}}` come from the sending department identity.
 */
export const EMAIL_TEMPLATE_VARIABLES = [
  'departmentName',
  'departmentLogo',
  'title',
  'summary',
  'badge',
  'facts',
  'descriptionBlock',
  'cpesBlock',
  'event',
  'deliveryId',
  'attempt',
  'sentAt',
  'payload',
] as const;

export type EmailTemplateVariable = (typeof EMAIL_TEMPLATE_VARIABLES)[number];

export interface EmailTemplateSource {
  event: string;
  deliveryId: string;
  attempt: number;
  sentAt: string;
  payload: unknown;
  brand?: EmailBrandContext | null;
}

export interface EmailTemplateDefinition {
  subject?: string | null;
  html?: string | null;
}

export interface EmailContent {
  /** Null when the operator set no subject template. */
  subject: string | null;
  /** Null when the operator set no HTML template. */
  html: string | null;
}

const VARIABLE_PATTERN = /\{\{\s*([a-zA-Z]+)\s*\}\}/g;

export function renderEmailTemplate(template: string, values: Record<string, string>): string {
  return template.replace(VARIABLE_PATTERN, (_match, key: string) => values[key] ?? '');
}

export function buildEmailTemplate(
  source: EmailTemplateSource,
  template: EmailTemplateDefinition,
): EmailContent {
  const event = describeEmailEvent(source.event, source.payload);
  const brand = brandTemplateValues(source.brand);
  const payload = typeof source.payload === 'string'
    ? source.payload
    : JSON.stringify(source.payload ?? {}, null, 2);

  const raw: Record<string, string> = {
    departmentName: (source.brand?.departmentName ?? '').trim() || 'Xeander',
    title: event.title,
    summary: event.summary,
    event: source.event,
    deliveryId: source.deliveryId,
    attempt: String(source.attempt),
    sentAt: formatTimestamp(source.sentAt),
    payload,
  };
  const safe: Record<string, string> = {
    departmentName: brand.departmentName,
    departmentLogo: brand.departmentLogo,
    title: escapeHtml(raw.title),
    summary: escapeHtml(raw.summary),
    badge: renderBadge(event.badge),
    facts: renderFacts(event.facts),
    descriptionBlock: renderDescriptionBlock(event.description),
    cpesBlock: renderCpesBlock(event.cpes, event.cpeCount),
    event: escapeHtml(raw.event),
    deliveryId: escapeHtml(raw.deliveryId),
    attempt: raw.attempt,
    sentAt: escapeHtml(raw.sentAt),
    payload: escapeHtml(raw.payload),
  };

  const subjectTemplate = (template.subject ?? '').trim();
  const htmlTemplate = (template.html ?? '').trim();
  return {
    subject: subjectTemplate
      ? renderEmailTemplate(subjectTemplate, raw).replace(/\s+/g, ' ').slice(0, 300)
      : null,
    html: htmlTemplate ? renderEmailTemplate(htmlTemplate, safe) : null,
  };
}
