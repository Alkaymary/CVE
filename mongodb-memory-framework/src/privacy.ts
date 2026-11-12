const PRIVATE_BLOCK = /<private>[\s\S]*?<\/private>/gi;
const FENCED_CODE = /```[\s\S]*?```/g;
const INLINE_CODE = /`[^`]*`/g;
const SENSITIVE_PATTERNS = [
  /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/i,
  /\b(?:api[_-]?key|access[_-]?token|refresh[_-]?token|authorization|password|passwd|client[_-]?secret)\b\s*[:=]\s*["']?[^\s"',;]+/i,
  /\bBearer\s+[A-Za-z0-9._~+/=-]{12,}/i,
  /\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16})\b/,
  /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/,
  /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:[^\s/@]+@/i,
];

export function stripPrivateContent(value: string): string {
  return value.replace(PRIVATE_BLOCK, '[private content omitted]').trim();
}

export function isEntirelyPrivate(value: string): boolean {
  return value.trim().length > 0 && stripPrivateContent(value) === '[private content omitted]';
}

export function normalizeRecallQuery(value: string): string {
  return stripPrivateContent(value)
    .replace(FENCED_CODE, ' ')
    .replace(INLINE_CODE, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 500);
}

export function normalizeMemoryContent(value: string): string {
  if (typeof value !== 'string') {
    throw new Error('Memory content must be text.');
  }
  const content = stripPrivateContent(value);
  if (!content || content === '[private content omitted]') {
    throw new Error('Memory content is empty after private sections were removed.');
  }
  if (containsSensitiveData(content)) {
    throw new Error('Memory content appears to contain a credential or secret and was not saved.');
  }
  if (content.length > 20_000) {
    throw new Error('Memory content must be 20,000 characters or fewer.');
  }
  return content;
}

export function containsSensitiveData(value: string): boolean {
  const content = stripPrivateContent(value);
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(content));
}

export function normalizeTags(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.some((tag) => typeof tag !== 'string')) {
    throw new Error('Tags must be an array of text values.');
  }
  return [...new Set(value.map((tag) => tag.trim()).filter(Boolean))]
    .slice(0, 10)
    .map((tag) => tag.slice(0, 40));
}
