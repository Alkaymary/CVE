/**
 * What an uploaded file may contain, decided from the bytes.
 *
 * The upload header is a claim; the first bytes are the file. Everything here
 * is pure so the rule can be tested without a request, and the allow-list is
 * deliberately short: images that a browser renders safely, PDF, the zipped
 * Office formats, and plain text. SVG, HTML and XML are refused because they
 * are executable documents, and legacy binary Office files are refused because
 * they carry macros.
 */

export const UPLOAD_MAX_BYTES = 6 * 1024 * 1024;
export const UPLOAD_MAX_COUNT = 3;
export const UPLOAD_MAX_TOTAL_BYTES = 12 * 1024 * 1024;

export interface DetectedFile {
  mime: string;
  kind: 'image' | 'document';
}

const TEXT_EXTENSIONS = new Set(['txt', 'csv', 'md', 'log']);
const ZIP_OFFICE: Record<string, string> = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

/** A stored name is a name, never a path or a control sequence. */
export function safeFilename(name: string | null | undefined): string {
  const base = String(name ?? '')
    .split(/[\\/]/)
    .pop() ?? '';
  const clean = base
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
  return clean || 'file';
}

function extensionOf(name: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(name);
  return match ? match[1].toLowerCase() : '';
}

function startsWith(buffer: Buffer, bytes: number[]): boolean {
  if (buffer.length < bytes.length) return false;
  return bytes.every((byte, index) => buffer[index] === byte);
}

function isWebp(buffer: Buffer): boolean {
  return buffer.length >= 12
    && buffer.subarray(0, 4).toString('latin1') === 'RIFF'
    && buffer.subarray(8, 12).toString('latin1') === 'WEBP';
}

function isPlainText(buffer: Buffer): boolean {
  if (buffer.includes(0)) return false;
  // Invalid UTF-8 becomes U+FFFD on decode, so a lossless round trip proves it.
  return Buffer.from(buffer.toString('utf8'), 'utf8').equals(buffer);
}

/** Returns the stored media type, or null when the file is not allowed. */
export function detectFile(
  buffer: Buffer,
  filename: string | null | undefined,
): DetectedFile | null {
  const name = safeFilename(filename);
  const extension = extensionOf(name);
  if (!buffer.length) return null;

  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { mime: 'image/png', kind: 'image' };
  }
  if (startsWith(buffer, [0xff, 0xd8, 0xff])) {
    return { mime: 'image/jpeg', kind: 'image' };
  }
  if (buffer.subarray(0, 6).toString('latin1') === 'GIF87a'
    || buffer.subarray(0, 6).toString('latin1') === 'GIF89a') {
    return { mime: 'image/gif', kind: 'image' };
  }
  if (isWebp(buffer)) {
    return { mime: 'image/webp', kind: 'image' };
  }
  if (startsWith(buffer, [0x25, 0x50, 0x44, 0x46])) { // %PDF
    return { mime: 'application/pdf', kind: 'document' };
  }
  if (startsWith(buffer, [0x50, 0x4b, 0x03, 0x04])) { // zip container
    const mime = ZIP_OFFICE[extension];
    return mime ? { mime, kind: 'document' } : null;
  }
  if (TEXT_EXTENSIONS.has(extension) && isPlainText(buffer)) {
    const mime = extension === 'csv'
      ? 'text/csv'
      : extension === 'md'
        ? 'text/markdown'
        : 'text/plain';
    return { mime, kind: 'document' };
  }
  return null;
}

/** Why a name or size was refused, for a message the user can act on. */
export function fileRejection(
  buffer: Buffer,
  filename: string | null | undefined,
): string | null {
  if (!buffer.length) return 'An attached file is empty';
  if (buffer.length > UPLOAD_MAX_BYTES) return 'An attached file is larger than 6 MB';
  if (!detectFile(buffer, filename)) {
    return 'That file type is not allowed (images, PDF, DOCX/XLSX/PPTX, TXT/CSV/MD only)';
  }
  return null;
}
