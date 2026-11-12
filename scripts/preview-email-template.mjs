import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Compile-free preview: inline the same substitution the product uses.
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderDepartmentLogo(name, logoDataUrl) {
  if (logoDataUrl && /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(logoDataUrl)) {
    return `<img src="${logoDataUrl}" alt="" width="40" height="40" style="display:block;width:40px;height:40px;border-radius:8px;border:1px solid rgba(255,255,255,.18);object-fit:cover;" />`;
  }
  const letter = ((name.trim()[0] || 'D').toUpperCase().match(/[A-Z0-9]/) || ['D'])[0];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="16" fill="#163a63"/><text x="40" y="52" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="36" font-weight="700" fill="#ffffff">${letter}</text></svg>`;
  return `<img src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="" width="40" height="40" style="display:block;width:40px;height:40px;border-radius:8px;border:1px solid rgba(255,255,255,.18);" />`;
}

const departmentName = 'International Smart Card QI';
const values = {
  departmentName: escapeHtml(departmentName),
  departmentLogo: renderDepartmentLogo(departmentName, null),
  badge: '<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:#b02a33;color:#fff;font-size:11px;font-weight:700;letter-spacing:.04em;">Critical</span>',
  title: escapeHtml('New advisory: CVE-2026-123551'),
  event: escapeHtml('vulnerability.created'),
  sentAt: escapeHtml('2026-11-08 15:12 UTC'),
  summary: escapeHtml('A remotely exploitable vulnerability was published for a product in your inventory.'),
  descriptionBlock: `<div style="margin:0 0 18px;padding:14px 16px;border:1px solid #dde5ef;border-radius:8px;background:#f8fafc;font-size:13px;line-height:1.6;color:#2a3f5c;">Remote attackers can reach the service over the network without privileges and may impact confidentiality, integrity, and availability.</div>`,
  facts: `
    <tr><td style="padding:10px 0;color:#5a6b80;width:34%;">CVE</td><td style="padding:10px 0;font-family:Consolas,Menlo,monospace;color:#0f1f33;">CVE-2026-123551</td></tr>
    <tr><td style="padding:10px 0;color:#5a6b80;">CVSS</td><td style="padding:10px 0;font-family:Consolas,Menlo,monospace;color:#0f1f33;">9.8</td></tr>
    <tr><td style="padding:10px 0;color:#5a6b80;">Vector</td><td style="padding:10px 0;font-family:Consolas,Menlo,monospace;color:#0f1f33;">CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H</td></tr>
  `,
  cpesBlock: `<div style="margin:16px 0 0;padding-top:14px;border-top:1px solid #dde5ef;"><div style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#5a6b80;margin-bottom:8px;">Affected products (1)</div><div style="font-family:Consolas,Menlo,monospace;font-size:12px;color:#0f1f33;line-height:1.5;">cpe:2.3:a:example:gateway:3.1.2:*:*:*:*:*:*:*</div></div>`,
  deliveryId: escapeHtml('dlv_preview_8f2a'),
};

const template = readFileSync(join(root, 'docs/email-templates/01-critical-alert.html'), 'utf8');
const html = template.replace(/\{\{\s*([a-zA-Z]+)\s*\}\}/g, (_m, key) => values[key] ?? '');
const out = join(root, 'docs/email-templates/preview-department-alert.html');
writeFileSync(out, html, 'utf8');
console.log(out);
