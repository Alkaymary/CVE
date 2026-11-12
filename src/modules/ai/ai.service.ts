import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '../../config/configuration';
import { currentTenant } from '../../core/tenancy/tenant-context';
import { CveEntity } from '../../core/entities/cve.entity';
import { CvesService } from '../cves/cves.service';
import { WorkspaceAiSettingsService } from '../workspace-settings/workspace-ai-settings.service';
import { CveVerifyPlan } from './cve-verify.service';

export interface CveAiPoc {
  language: string;
  description: string;
  code: string;
  safety: string;
}

export interface CveAiResult {
  summary: string;
  flowchart: string;
  poc: CveAiPoc;
  deepsearch: string;
  model: string;
  generatedAt: string;
}

export interface CvePythonPoc {
  language: 'python';
  description: string;
  code: string;
  safety: string;
  model: string;
  generatedAt: string;
}

export type ReportLang = 'ar' | 'en';

export interface CveReport {
  cveId: string;
  severity: string | null;
  cvssScore: number | null;
  cwe: string | null;
  published: string | null;
  lang: ReportLang;
  generatedAt: string;
  concept: string[];
  reproduction: string[];
  capability: string[];
  requirements: string[];
}

const REPORT_LABELS: Record<
  ReportLang,
  {
    title: string;
    classification: string;
    concept: string;
    reproduction: string;
    capability: string;
    requirements: string;
    cve: string;
    severity: string;
    cvss: string;
    cwe: string;
    published: string;
    generated: string;
  }
> = {
  ar: {
    title: 'تقرير التحقق من الثغرة',
    classification: 'استخدام مختبري مصرّح به فقط — يُمنع الاستخدام خارج النطاق المصرّح به.',
    concept: 'أولاً: ملخص الفكرة',
    reproduction: 'ثانياً: كيفية الاستنساخ',
    capability: 'ثالثاً: القدرة والإمكانية',
    requirements: 'رابعاً: متطلبات الاستنساخ',
    cve: 'الثغرة',
    severity: 'الخطورة',
    cvss: 'درجة CVSS',
    cwe: 'CWE',
    published: 'تاريخ النشر',
    generated: 'تاريخ التقرير',
  },
  en: {
    title: 'Vulnerability Verification Report',
    classification: 'AUTHORIZED LAB USE ONLY — any use outside the authorized scope is prohibited.',
    concept: '1. Concept summary',
    reproduction: '2. How to reproduce',
    capability: '3. Capability assessment',
    requirements: '4. Reproduction requirements',
    cve: 'CVE',
    severity: 'Severity',
    cvss: 'CVSS score',
    cwe: 'CWE',
    published: 'Published',
    generated: 'Report date',
  },
};

export function reportLabels(lang: ReportLang) {
  return REPORT_LABELS[lang];
}

const SYSTEM_PROMPT = `You are a senior offensive-security engineer assisting an AUTHORIZED vulnerability-assessment (VA/PT) team. All analysis is for authorized, lab-only testing of systems the team owns or is contracted to test.

Rules:
- Be precise and technical. Base everything on the given CVE data; do not invent CVE IDs or products.
- Provide a NON-DESTRUCTIVE verification PoC that only proves the issue in a lab (version/banner checks, safe payloads, boolean confirmation). Never include mass-exploitation, ransomware, persistence, lateral movement, data exfiltration, or DoS/flooding code.
- Always include a safety note and the required preconditions.
- Respond with a SINGLE JSON object and nothing else, using exactly these keys:
{
  "summary": "2-4 sentence plain-language summary of the vulnerability and its impact",
  "flowchart": "a valid Mermaid flowchart string beginning with 'graph TD' that describes the verification/exploitation STEPS from fingerprinting to confirming the vulnerability (lab-only). Keep node labels short and quote any label containing punctuation.",
  "poc": {
    "language": "bash | python | http | ...",
    "description": "what the PoC does and the expected confirmation signal",
    "code": "complete, runnable, NON-DESTRUCTIVE PoC with comments",
    "safety": "safety note plus required preconditions and scope"
  },
  "deepsearch": "a thorough Markdown analysis with exactly these sections: ## Root cause, ## Affected components, ## Attack scenario, ## Detection & indicators, ## Mitigation & remediation, ## References"
}
Keep the whole response concise: deepsearch at most ~450 words total, PoC at most ~60 lines. Output valid JSON only.`;

const VERIFY_PLAN_PROMPT = `You design NON-DESTRUCTIVE, read-only verification plans for an AUTHORIZED vulnerability-assessment (VA/PT) team. Given a CVE, describe how to check from the outside whether a target is running the vulnerable software version.

Hard rules:
- READ-ONLY only. No payloads that modify data, no exploitation, no authentication attempts, no denial of service.
- Respond with a SINGLE JSON object and nothing else, using exactly these keys:
{
  "product": "the vulnerable product token as it usually appears in HTTP responses (e.g. jquery, nginx, wordpress, apache, openssl), or null if unknown",
  "versionRegex": "a short JavaScript regex WITHOUT flags or lookbehind that captures that product's version from HTTP response headers or body in capture group 1, e.g. jquery[.-/]v?([0-9]+\\\\.[0-9]+(?:\\\\.[0-9]+)?) ; or null",
  "vulnerableSignature": "a short literal string (<=120 chars) whose presence in a response indicates the vulnerable version; or null",
  "fixedSignature": "a short literal string that indicates the patched/absent state; or null",
  "activeChecks": [
    {
      "method": "GET",
      "path": "/relative/path/or?param={{canary}}",
      "headers": { "Accept": "application/json" },
      "match": { "statusIn": [200], "bodyContains": "string", "bodyRegex": "regex", "header": { "name": "content-type", "contains": "json" }, "reflected": true },
      "vulnerable": true,
      "reason": "why this check is safe and what a match means"
    }
  ],
  "pocScript": {
    "language": "bash | python | ...",
    "description": "what the script does and the expected confirmation signal",
    "code": "a complete, NON-DESTRUCTIVE reference verification script for a lab (no exploitation beyond confirming the issue; no destructive or state-changing actions)",
    "safety": "safety note and required preconditions"
  },
  "behavioral": {
    "inject": "query | path | fragment",
    "param": "q",
    "payloadTemplate": "\"><img src=x onerror=fetch('{{canary}}')>",
    "notes": "where the payload is injected and what a fired canary proves"
  },
  "notes": "one or two sentences on what the check looks for"
}

  behavioral rules:
- Set "behavioral" to null when the CVE has no externally reproducible injection point (e.g. purely version/design issues).
- payloadTemplate MUST contain the literal token {{canary}} and MUST be proof-of-execution ONLY: it may trigger an alert, a dialog, or a request to the canary URL. It must NOT read, exfiltrate, or modify any data, and must not persist. Keep it <= 300 characters.

activeChecks rules (0 to 6 items):
- READ-ONLY and safe on production: method GET/HEAD/OPTIONS only; no request bodies; no state-changing, destructive, or authentication actions.
- "path" MUST be relative to the target origin (never an absolute URL, never another host). Use "{{canary}}" when you need a unique token reflected back.
- Include only the match keys that apply. Set "vulnerable": true when a match proves the issue, false when a match proves it is fixed.`;

const POC_PYTHON_PROMPT = `You generate a NON-DESTRUCTIVE, lab-only Python verification script for an AUTHORIZED vulnerability-assessment (VA/PT) team testing systems they own or are contracted to test.

Hard rules:
- Python 3, STANDARD LIBRARY ONLY (urllib, ssl, re, argparse, json, sys, socket). No pip installs, no third-party imports.
- CLI: --target (required, e.g. http://host:port), --timeout seconds (default 8).
- Strategy, in order: (1) fingerprint the product/version from Server headers, banners or body and compare against the vulnerable range from the CVE; (2) at most ONE safe boolean probe — a normal GET to an existing endpoint or parameter that distinguishes vulnerable from fixed WITHOUT changing state, no authentication attempts, no payloads that write, persist, exfiltrate, or deny service.
- Print exactly one result line: [VULNERABLE] / [NOT VULNERABLE] / [UNKNOWN] plus a short reason. Exit codes: 0 / 1 / 2 respectively.
- Handle connection/timeout errors gracefully (report [UNKNOWN], exit 2).
- The script header comment must state AUTHORIZED LAB USE ONLY and include TARGET/SCOPE placeholders.
- Respond with a SINGLE JSON object and nothing else, using exactly these keys:
{
  "description": "what the script checks and the confirmation signal (2-3 sentences)",
  "code": "the complete runnable script, at most ~120 lines",
  "safety": "safety note, required preconditions and scope limits"
}
Output valid JSON only.`;

/** Formal lab report content: concept, reproduction, capability, requirements. */
const REPORT_PROMPT = `You write the body of a FORMAL lab verification report for an AUTHORIZED vulnerability-assessment (VA/PT) team. Framing is strictly NON-DESTRUCTIVE, lab-only verification — no exploitation guidance beyond confirming the issue, no mass scanning, no destructive actions.

Respond in LANGUAGE = %%LANG%%.
Respond with a SINGLE JSON object and nothing else, using exactly these keys:
{
  "concept": "concept summary of the vulnerability: what it is, where it lives, why it happens (1-2 short paragraphs, blank line between paragraphs)",
  "reproduction": ["ordered lab reproduction steps, 4-10 items, each a single concrete action starting with a verb"],
  "capability": "capability assessment: what successful confirmation achieves and which exploitability factors matter (1-2 short paragraphs, blank line between paragraphs)",
  "requirements": ["concrete prerequisites: tools, lab environment, access level, skills (3-8 items)"]
}
Keep it tight and factual, grounded ONLY in the given CVE data. Output valid JSON only.`;

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly cves: CvesService,
    private readonly settings: WorkspaceAiSettingsService,
  ) {}

  private ds(): AppConfig['deepseek'] | undefined {
    return this.config.get<AppConfig['deepseek']>('deepseek');
  }

  async isConfigured(): Promise<boolean> {
    const tenant = currentTenant();
    if (tenant) return Boolean(await this.settings.resolve(tenant.workspaceId));
    return Boolean(this.ds()?.apiKey);
  }

  async analyzeCve(cveId: string): Promise<CveAiResult> {
    const ds = await this.requireDs();
    const cve = await this.cves.getById(cveId);
    const parsed = await this.callDeepSeek(ds, SYSTEM_PROMPT, this.buildUserPrompt(cve));
    return this.normalize(parsed, ds.model);
  }

  /** Standalone, ready-to-scan Python PoC script for lab verification. */
  async buildPythonPoc(cveId: string): Promise<CvePythonPoc> {
    const ds = await this.requireDs('poc');
    const cve = await this.cves.getById(cveId);
    const parsed = (await this.callDeepSeek(
      ds,
      POC_PYTHON_PROMPT,
      this.buildUserPrompt(cve),
    )) as Record<string, unknown>;
    const s = (v: unknown): string => (typeof v === 'string' ? v : '');
    const code = s(parsed.code);
    if (!code.trim()) {
      throw new ServiceUnavailableException('DeepSeek returned an empty PoC script');
    }
    return {
      language: 'python',
      description: s(parsed.description),
      code,
      safety: s(parsed.safety),
      model: ds.model,
      generatedAt: new Date().toISOString(),
    };
  }

  /** Formal report body (concept, reproduction, capability, requirements). */
  async buildCveReport(cveId: string, lang: ReportLang): Promise<CveReport> {
    const ds = await this.requireDs('report');
    const cve = await this.cves.getById(cveId);
    const parsed = (await this.callDeepSeek(
      ds,
      REPORT_PROMPT.replace('%%LANG%%', lang === 'ar' ? 'ARABIC' : 'ENGLISH'),
      this.buildUserPrompt(cve),
    )) as Record<string, unknown>;
    const paras = (v: unknown): string[] =>
      typeof v === 'string'
        ? v.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).slice(0, 6)
        : [];
    const items = (v: unknown): string[] =>
      Array.isArray(v)
        ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()).map((x) => x.trim()).slice(0, 12)
        : [];
    return {
      cveId: cve.cveId,
      severity: cve.severity ?? null,
      cvssScore: cve.cvssScore ?? null,
      cwe: cve.cwe ?? null,
      published: cve.published ? new Date(cve.published).toISOString() : null,
      lang,
      generatedAt: new Date().toISOString(),
      concept: paras(parsed.concept),
      reproduction: items(parsed.reproduction),
      capability: paras(parsed.capability),
      requirements: items(parsed.requirements),
    };
  }

  async buildVerificationPlan(cveId: string): Promise<CveVerifyPlan> {
    const ds = await this.requireDs('verify');
    const cve = await this.cves.getById(cveId);
    const parsed = (await this.callDeepSeek(
      ds,
      VERIFY_PLAN_PROMPT,
      this.buildUserPrompt(cve),
    )) as Record<string, unknown>;
    const s = (v: unknown): string | null =>
      typeof v === 'string' && v.trim() ? v.trim() : null;
    const pocRaw = (parsed.pocScript ?? {}) as Record<string, unknown>;
    const pocScript = typeof pocRaw.code === 'string' && pocRaw.code.trim()
      ? {
          language: s(pocRaw.language) ?? 'text',
          description: s(pocRaw.description) ?? '',
          code: String(pocRaw.code),
          safety: s(pocRaw.safety) ?? '',
        }
      : null;

    const behavioralRaw = parsed.behavioral;
    let behavioral: CveVerifyPlan['behavioral'] = null;
    if (behavioralRaw && typeof behavioralRaw === 'object') {
      const b = behavioralRaw as Record<string, unknown>;
      const tpl = typeof b.payloadTemplate === 'string' ? b.payloadTemplate : '';
      const inject = b.inject === 'path' || b.inject === 'fragment' ? b.inject : 'query';
      if (tpl.includes('{{canary}}') && tpl.length <= 300) {
        behavioral = {
          inject,
          param: typeof b.param === 'string' ? b.param : null,
          payloadTemplate: tpl,
          notes: typeof b.notes === 'string' ? b.notes : '',
        };
      }
    }

    return {
      product: s(parsed.product),
      versionRegex: s(parsed.versionRegex),
      vulnerableSignature: s(parsed.vulnerableSignature),
      fixedSignature: s(parsed.fixedSignature),
      activeChecks: this.normalizeActiveChecks(parsed.activeChecks),
      pocScript,
      behavioral,
      notes: s(parsed.notes) ?? '',
    };
  }

  /** Validate the model's active checks; drop anything outside the allowed, read-only shape. */
  private normalizeActiveChecks(raw: unknown): CveVerifyPlan['activeChecks'] {
    if (!Array.isArray(raw)) return [];
    const methods = new Set(['GET', 'HEAD', 'OPTIONS']);
    const out: CveVerifyPlan['activeChecks'] = [];
    for (const item of raw.slice(0, 6)) {
      if (typeof item !== 'object' || item === null) continue;
      const c = item as Record<string, unknown>;
      const method = typeof c.method === 'string' ? c.method.toUpperCase() : 'GET';
      if (!methods.has(method)) continue;
      const path = typeof c.path === 'string' ? c.path.trim() : '';
      if (!path || /^https?:\/\//i.test(path) || path.startsWith('//')) continue;
      const match = (typeof c.match === 'object' && c.match !== null ? c.match : {}) as Record<string, unknown>;
      const statusIn = Array.isArray(match.statusIn)
        ? match.statusIn.filter((n): n is number => typeof n === 'number').slice(0, 10)
        : undefined;
      const header =
        typeof match.header === 'object' && match.header !== null
          ? (match.header as Record<string, unknown>)
          : null;
      out.push({
        method: method as 'GET' | 'HEAD' | 'OPTIONS',
        path,
        headers:
          typeof c.headers === 'object' && c.headers !== null
            ? (c.headers as Record<string, string>)
            : undefined,
        match: {
          statusIn,
          bodyContains: typeof match.bodyContains === 'string' ? match.bodyContains.slice(0, 200) : undefined,
          bodyRegex: typeof match.bodyRegex === 'string' ? match.bodyRegex.slice(0, 300) : undefined,
          header:
            header && typeof header.name === 'string' && typeof header.contains === 'string'
              ? { name: header.name, contains: header.contains.slice(0, 200) }
              : undefined,
          reflected: match.reflected === true,
        },
        vulnerable: c.vulnerable !== false,
        reason: typeof c.reason === 'string' ? c.reason.slice(0, 300) : undefined,
      });
    }
    return out;
  }

  private async requireDs(
    feature: 'report' | 'verify' | 'poc' | null = null,
  ): Promise<AppConfig['deepseek']> {
    const tenant = currentTenant();
    if (tenant) {
      if (feature) await this.settings.assertFeature(tenant.workspaceId, feature);
      const resolved = await this.settings.resolve(tenant.workspaceId);
      if (!resolved) {
        throw new ServiceUnavailableException('AI is not configured for this department');
      }
      return {
        apiKey: resolved.apiKey,
        baseUrl: resolved.baseUrl,
        model: resolved.model,
        timeoutMs: resolved.timeoutMs,
      };
    }
    const ds = this.ds();
    if (!ds?.apiKey) {
      throw new ServiceUnavailableException(
        'DeepSeek API key is not configured (set DEEPSEEK_API_KEY)',
      );
    }
    return ds;
  }

  private async callDeepSeek(
    ds: AppConfig['deepseek'],
    system: string,
    user: string,
  ): Promise<unknown> {
    const tenant = currentTenant();
    // One provider request is one quota unit, counted where the request is made.
    if (tenant) await this.settings.consume(tenant.workspaceId);
    let response: Response;
    try {
      response = await fetch(`${ds.baseUrl.replace(/\/+$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ds.apiKey}`,
        },
        body: JSON.stringify({
          model: ds.model,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.2,
          stream: false,
          max_tokens: 8192,
        }),
        signal: AbortSignal.timeout(ds.timeoutMs),
      });
    } catch (error) {
      const message = (error as Error).message;
      this.logger.error(`DeepSeek request failed: ${message}`);
      throw new ServiceUnavailableException(`DeepSeek request failed: ${message}`);
    }

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      this.logger.error(`DeepSeek API ${response.status}: ${text.slice(0, 300)}`);
      throw new ServiceUnavailableException(`DeepSeek API error ${response.status}`);
    }

    const json = (await response.json()) as {
      choices?: { message?: { content?: string }; finish_reason?: string }[];
    };
    const choice = json.choices?.[0];
    const content = choice?.message?.content ?? '';
    if (!content) {
      throw new ServiceUnavailableException('DeepSeek returned an empty response');
    }
    try {
      return this.parseJson(content);
    } catch (error) {
      if (choice?.finish_reason === 'length') {
        throw new ServiceUnavailableException(
          'DeepSeek response was truncated by the token limit — please try again',
        );
      }
      throw error;
    }
  }

  private buildUserPrompt(cve: CveEntity): string {
    const cpes = (cve.cpes ?? [])
      .map((c) => `${c.part}:${c.vendor}:${c.product}:${c.version || '*'}`)
      .slice(0, 40);
    const refs = (cve.references ?? [])
      .map((r) => `${r.url}${r.source ? ` (${r.source})` : ''}`)
      .slice(0, 20);
    return [
      `CVE: ${cve.cveId}`,
      `Severity: ${cve.severity ?? 'UNKNOWN'} (CVSS ${cve.cvssScore ?? 'n/a'})`,
      `CVSS vector: ${cve.vector ?? 'n/a'}`,
      `CWE: ${cve.cwe ?? 'n/a'}`,
      `Published: ${cve.published ? new Date(cve.published).toISOString() : 'n/a'}`,
      `Modified: ${cve.modified ? new Date(cve.modified).toISOString() : 'n/a'}`,
      `Description: ${cve.description ?? ''}`,
      cpes.length ? `Affected CPEs:\n- ${cpes.join('\n- ')}` : 'Affected CPEs: none recorded',
      refs.length ? `References:\n- ${refs.join('\n- ')}` : 'References: none recorded',
      '',
      'Produce the JSON analysis described in the system instructions.',
    ].join('\n');
  }

  private parseJson(content: string): unknown {
    const text = content.trim();
    const candidates: string[] = [text];
    const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
    if (fence) candidates.push(fence[1].trim());
    const first = text.indexOf('{');
    const last = text.lastIndexOf('}');
    if (first >= 0 && last > first) candidates.push(text.slice(first, last + 1));
    for (const candidate of candidates) {
      try {
        return JSON.parse(candidate);
      } catch {
        /* try the next candidate */
      }
    }
    throw new ServiceUnavailableException('Could not parse DeepSeek JSON response');
  }

  /**
   * Behaviour review of a compact audit timeline for an authorized operator.
   * Summarises patterns; does not invent events that are not in the input.
   */
  async analyseUserBehaviour(input: {
    actor: { id: number; email?: string | null; displayName?: string | null };
    period: { from: string | null; to: string | null };
    counts: { actions: number; failures: number; reads: number };
    events: Array<{
      occurredAt: string;
      action: string;
      outcome: string;
      integrity: string;
      resourceType?: string | null;
      resourceId?: string | null;
      httpMethod?: string | null;
      path?: string | null;
      statusCode?: number | null;
      summary?: string | null;
    }>;
    lang?: 'ar' | 'en';
  }): Promise<{
    summary: string;
    patterns: string[];
    anomalies: string[];
    riskNotes: string[];
    model: string;
    generatedAt: string;
    eventCount: number;
  }> {
    const ds = await this.requireDs();
    const lang = input.lang === 'en' ? 'en' : 'ar';
    const capped = input.events.slice(0, 80).map((e) => ({
      at: e.occurredAt,
      action: e.action,
      outcome: e.outcome,
      integrity: e.integrity,
      resource: e.resourceType
        ? `${e.resourceType}${e.resourceId ? ':' + e.resourceId : ''}`
        : null,
      http: e.httpMethod && e.path
        ? `${e.httpMethod} ${e.path}${e.statusCode != null ? ' → ' + e.statusCode : ''}`
        : null,
      summary: e.summary ?? null,
    }));
    const system = `You are a security operations analyst reviewing an AUTHORIZED operator's audit timeline inside a private vulnerability-management console (CVEM).
Rules:
- Base every claim on the provided events only. Do not invent actions, resources, or times.
- Focus on behaviour patterns: volume, failure clusters, unusual hours, sensitive resource access, rapid retries, scope hopping.
- Do not accuse; describe evidence and residual uncertainty.
- Respond with a SINGLE JSON object and nothing else:
{
  "summary": "3-6 sentence narrative of what the operator did in this period",
  "patterns": ["short pattern bullets"],
  "anomalies": ["short anomaly bullets, empty array if none"],
  "riskNotes": ["operational follow-up notes, empty if none"]
}
Write all string values in ${lang === 'ar' ? 'Arabic' : 'English'}. Keep the whole response concise.`;
    const userPrompt = [
      'Operator audit timeline for behaviour review.',
      JSON.stringify({
        actor: input.actor,
        period: input.period,
        counts: input.counts,
        events: capped,
      }),
      'Produce the JSON analysis described in the system instructions.',
    ].join('\n');
    const parsed = (await this.callDeepSeek(ds, system, userPrompt)) as Record<string, unknown>;
    const list = (v: unknown): string[] =>
      Array.isArray(v)
        ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 12)
        : [];
    return {
      summary: typeof parsed.summary === 'string' ? parsed.summary : '',
      patterns: list(parsed.patterns),
      anomalies: list(parsed.anomalies),
      riskNotes: list(parsed.riskNotes),
      model: ds.model,
      generatedAt: new Date().toISOString(),
      eventCount: capped.length,
    };
  }

  private normalize(raw: unknown, model: string): CveAiResult {
    const r = (raw ?? {}) as Record<string, unknown>;
    const poc = (r.poc ?? {}) as Record<string, unknown>;
    const str = (v: unknown, fallback = ''): string =>
      typeof v === 'string' ? v : fallback;
    return {
      summary: str(r.summary),
      flowchart: str(r.flowchart),
      poc: {
        language: str(poc.language, 'text'),
        description: str(poc.description),
        code: str(poc.code),
        safety: str(poc.safety),
      },
      deepsearch: str(r.deepsearch),
      model,
      generatedAt: new Date().toISOString(),
    };
  }
}
