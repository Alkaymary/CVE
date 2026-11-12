import { escapeHtml } from './email-events';

/** Department identity injected into outbound HTML email templates. */
export interface EmailBrandContext {
  departmentName: string;
  logoDataUrl: string | null;
}

const LOGO_DATA_URL = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;

function monogramLetter(name: string): string {
  const letter = (name.trim()[0] || 'D').toUpperCase();
  return /[A-Z0-9]/.test(letter) ? letter : 'D';
}

/** Renders a 40×40 logo image, or a monogram mark when no logo is stored. */
export function renderDepartmentLogo(name: string, logoDataUrl: string | null): string {
  if (logoDataUrl && LOGO_DATA_URL.test(logoDataUrl.trim())) {
    return `<img src="${logoDataUrl.trim()}" alt="" width="40" height="40" style="display:block;width:40px;height:40px;border-radius:8px;border:1px solid rgba(255,255,255,.18);object-fit:cover;" />`;
  }
  const letter = monogramLetter(name);
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">',
    '<rect width="80" height="80" rx="16" fill="#163a63"/>',
    `<text x="40" y="52" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-size="36" font-weight="700" fill="#ffffff">${letter}</text>`,
    '</svg>',
  ].join('');
  return `<img src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="" width="40" height="40" style="display:block;width:40px;height:40px;border-radius:8px;border:1px solid rgba(255,255,255,.18);" />`;
}

export function brandTemplateValues(brand: EmailBrandContext | null | undefined): {
  departmentName: string;
  departmentLogo: string;
} {
  const departmentName = (brand?.departmentName ?? '').trim() || 'Xeander';
  return {
    departmentName: escapeHtml(departmentName),
    departmentLogo: renderDepartmentLogo(departmentName, brand?.logoDataUrl ?? null),
  };
}
