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
    ? 'padding:10px 0;font-family:Consolas,Menlo,monospace;color:#0f1f33;text-align:right;'
    : 'padding:10px 0;font-weight:600;color:#0f1f33;text-align:right;';
  return `<tr><td style="padding:10px 0;color:#5a6b80;width:38%;border-bottom:1px solid #dde5ef;">${escapeHtml(label)}</td><td style="${valueStyle}border-bottom:1px solid #dde5ef;">${escapeHtml(value)}</td></tr>`;
}

const departmentName = 'International Smart Card QI';
const values = {
  departmentName: escapeHtml(departmentName),
  departmentLogo: renderDepartmentLogo(departmentName),
  badge: '<span style="display:inline-block;background:#5a6b80;color:#ffffff;font-family:Consolas,Menlo,monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;padding:4px 10px;border-radius:999px;">Test</span>',
  title: escapeHtml('Integration channel test'),
  event: escapeHtml('integration.test'),
  sentAt: escapeHtml('2026-11-09 10:20 UTC'),
  summary: escapeHtml('This confirms the department email channel can leave Xeander through the configured SMTP relay.'),
  descriptionBlock: '',
  facts: [
    factRow('Channel', 'Email'),
    factRow('Event', 'integration.test', true),
    factRow('Note', 'SMTP channel verification'),
  ].join('').replace(/border-bottom:1px solid #dde5ef;(?=[^<]*<\/tr>\s*$)/, ''),
  cpesBlock: '',
  deliveryId: escapeHtml('dlv_integ_test'),
};

const template = readFileSync(join(root, 'docs/email-templates/03-integration-test.html'), 'utf8');
const html = template.replace(/\{\{\s*([a-zA-Z]+)\s*\}\}/g, (_m, key) => values[key] ?? '');
const outDocs = join(root, 'docs/email-templates/preview-integration-test.html');
const outPublic = join(root, 'public/email-preview-integration.html');
writeFileSync(outDocs, html, 'utf8');
writeFileSync(outPublic, html, 'utf8');
console.log(outPublic);
