import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderDepartmentLogo(name) {
  const letter = ((name.trim()[0] || 'D').toUpperCase().match(/[A-Z0-9]/) || ['D'])[0];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="16" fill="#163a63"/><text x="40" y="52" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="36" font-weight="700" fill="#ffffff">${letter}</text></svg>`;
  return `<img src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="" width="40" height="40" style="display:block;width:40px;height:40px;border-radius:8px;border:1px solid rgba(255,255,255,.18);" />`;
}

function factRow(label, value, mono = false) {
  const valueStyle = mono
    ? 'padding:10px 0;font-family:Consolas,Menlo,monospace;color:#0f1f33;'
    : 'padding:10px 0;color:#0f1f33;';
  return `<tr><td style="padding:10px 0;color:#5a6b80;width:34%;">${escapeHtml(label)}</td><td style="${valueStyle}">${escapeHtml(value)}</td></tr>`;
}

const departmentName = 'International Smart Card QI';
const values = {
  departmentName: escapeHtml(departmentName),
  departmentLogo: renderDepartmentLogo(departmentName),
  badge: '<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#b02a33;color:#fff;font-size:11px;font-weight:700;letter-spacing:.04em;">Critical</span>',
  title: escapeHtml('CVE-2026-123551 on portal.example'),
  event: escapeHtml('finding.created'),
  sentAt: escapeHtml('2026-11-08 15:40 UTC'),
  summary: escapeHtml('Nginx on portal.example matched CVE-2026-123551. Review the finding and confirm the exposure.'),
  facts: [
    factRow('Asset', 'portal.example'),
    factRow('URL', 'https://portal.example', true),
    factRow('CVE', 'CVE-2026-123551', true),
    factRow('Technology', 'Nginx'),
    factRow('Vendor', 'f5', true),
    factRow('Product', 'nginx', true),
    factRow('Version', '1.26.2', true),
    factRow('Confidence', 'Certain'),
    factRow('Certainty', 'Confirmed'),
    factRow('Severity', 'Critical'),
    factRow('CVSS', '9.8', true),
    factRow('Status', 'Open'),
    factRow('Finding', '91', true),
  ].join(''),
  deliveryId: escapeHtml('dlv_finding_91'),
};

const template = readFileSync(join(root, 'docs/email-templates/02-asset-finding.html'), 'utf8');
const html = template.replace(/\{\{\s*([a-zA-Z]+)\s*\}\}/g, (_m, key) => values[key] ?? '');
const outDocs = join(root, 'docs/email-templates/preview-asset-finding.html');
const outPublic = join(root, 'public/email-preview-finding.html');
writeFileSync(outDocs, html, 'utf8');
writeFileSync(outPublic, html, 'utf8');
console.log(outPublic);
