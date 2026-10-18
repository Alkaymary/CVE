import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { AppConfig } from '../../config/configuration';
import { Evidence, ZapAlert } from './dast.types';
import { redactText, redactUrl, ScanPolicy, escapeRegex } from './scan-policy';

@Injectable()
export class ZapClient {
  constructor(private readonly config: ConfigService) {}
  get settings(): AppConfig['dast'] { return this.config.getOrThrow<AppConfig['dast']>('dast'); }

  async call<T = Record<string, unknown>>(component: string, kind: 'view' | 'action', method: string, params: Record<string, string> = {}, signal?: AbortSignal): Promise<T> {
    const url = new URL(`/JSON/${component}/${kind}/${method}/`, this.settings.apiUrl);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    let response: Response;
    try {
      response = await fetch(url, {
        headers: { 'X-ZAP-API-Key': this.settings.apiKey },
        redirect: 'error',
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15_000)]) : AbortSignal.timeout(15_000),
      });
    } catch { throw new Error(`ZAP ${component}.${method} is unavailable or timed out`); }
    if (!response.ok) throw new Error(`ZAP ${component}.${method}: HTTP ${response.status}`);
    const result = await response.json() as { code?: string; message?: string } & T;
    if (result.code) throw new Error(`ZAP ${component}.${method}: ${result.code}`);
    return result;
  }

  async version(): Promise<string> {
    return (await this.call<{ version: string }>('core', 'view', 'version')).version;
  }

  async prepare(policy: ScanPolicy, signal: AbortSignal): Promise<string> {
    // The worker owns a dedicated daemon and a PostgreSQL advisory lock. Never
    // point this service at a ZAP instance used by another application/operator.
    await this.stopAll();
    await this.call('core', 'action', 'newSession', { overwrite: 'true' }, signal);
    await this.call('core', 'action', 'setMode', { mode: 'protect' }, signal);
    const name = 'cvem-scope';
    const { contextId } = await this.call<{ contextId: string }>('context', 'action', 'newContext', { contextName: name }, signal);
    await this.call('context', 'action', 'includeInContext', { contextName: name, regex: policy.includeRegex }, signal);
    const excludes = [
      `${escapeRegex(policy.origin)}(?i:.*(?:/)(?:logout|log-out|signout|sign-out|delete|remove|unsubscribe|checkout|payment|purchase|reset)(?:[/?#.;_-].*)?)`,
      `${escapeRegex(policy.origin)}(?i:.*[?&](?:action|do|operation|cmd)=(?:delete|remove|logout|unsubscribe|purchase|checkout|reset)(?:&.*)?)`,
      ...policy.profile.excludedPaths.map((path) => `${escapeRegex(policy.origin)}${escapeRegex(path.replace(/\/$/, ''))}(?:[/?].*)?`),
    ];
    for (const regex of excludes) await this.call('context', 'action', 'excludeFromContext', { contextName: name, regex }, signal);
    await this.call('context', 'action', 'setContextInScope', { contextName: name, booleanInScope: 'true' }, signal);
    await this.call('pscan', 'action', 'setScanOnlyInScope', { onlyInScope: 'true' }, signal);
    await this.call('pscan', 'action', 'setEnabled', { enabled: 'true' }, signal);
    await this.call('pscan', 'action', 'setMaxAlertsPerRule', { maxAlerts: '30' }, signal);
    await this.call('pscan', 'action', 'setMaxBodySizeInBytes', { maxSize: '1048576' }, signal);
    return contextId;
  }

  async active(url: string, contextId: string, rules: string[], signal: AbortSignal): Promise<string> {
    const policy = 'cvem-reviewed';
    const { scanPolicyNames } = await this.call<{ scanPolicyNames: string[] }>('ascan', 'view', 'scanPolicyNames', {}, signal);
    if (!scanPolicyNames.includes(policy)) await this.call('ascan', 'action', 'addScanPolicy', { scanPolicyName: policy, attackStrength: 'LOW', alertThreshold: 'MEDIUM' }, signal);
    await this.call('ascan', 'action', 'disableAllScanners', { scanPolicyName: policy }, signal);
    const scannerIds = rules.length ? rules : (await this.call<{ scanners: Array<{ id: string }> }>('ascan', 'view', 'scanners', {}, signal)).scanners.map((scanner) => scanner.id);
    if (!scannerIds.length) throw new Error('ZAP returned no active scanners');
    await this.call('ascan', 'action', 'enableScanners', { scanPolicyName: policy, ids: scannerIds.join(',') }, signal);
    for (const id of scannerIds) await this.call('ascan', 'action', 'setScannerAttackStrength', { scanPolicyName: policy, id, attackStrength: 'LOW' }, signal);
    const { scan } = await this.call<{ scan: string }>('ascan', 'action', 'scan', {
      url, contextId, scanPolicyName: policy, recurse: 'false', inScopeOnly: 'true', method: 'GET',
    }, signal);
    return scan;
  }

  async alerts(signal?: AbortSignal): Promise<{ items: ZapAlert[]; truncated: boolean }> {
    const items: ZapAlert[] = [];
    for (let start = 0; start < 500; start += 100) {
      const data = await this.call<{ alerts: ZapAlert[] }>('core', 'view', 'alerts', { start: String(start), count: '100' }, signal);
      items.push(...data.alerts);
      if (data.alerts.length < 100) return { items, truncated: false };
    }
    return { items, truncated: true };
  }

  async evidence(alert: ZapAlert, signal?: AbortSignal): Promise<Evidence> {
    const evidence: Evidence = {
      source: 'zap', observedAt: new Date().toISOString(), requestUrl: redactUrl(alert.url),
      observed: redactText(alert.evidence || alert.other || 'Scanner alert without a proof excerpt'),
      messageId: alert.messageId,
    };
    if (!alert.messageId) return evidence;
    const { message } = await this.call<{ message: { requestHeader: string; responseHeader: string; responseBody: string } }>('core', 'view', 'message', { id: alert.messageId }, signal);
    evidence.method = message.requestHeader.split(' ')[0];
    evidence.status = Number(/^HTTP\/\S+\s+(\d+)/.exec(message.responseHeader)?.[1] ?? 0);
    evidence.responseSha256 = createHash('sha256').update(message.responseHeader + message.responseBody).digest('hex');
    evidence.responseHeaders = {};
    // Store neither cookies/authentication headers nor complete request/response bodies.
    for (const line of message.responseHeader.split(/\r?\n/)) {
      const separator = line.indexOf(':');
      const key = line.slice(0, separator).toLowerCase();
      if (separator > 0 && ['content-type', 'server', 'x-powered-by', 'x-frame-options', 'content-security-policy'].includes(key)) {
        evidence.responseHeaders[key] = redactText(line.slice(separator + 1).trim());
      }
    }
    return evidence;
  }

  async stopAll(): Promise<void> {
    await this.call('ascan', 'action', 'stopAllScans');
    await this.call('pscan', 'action', 'clearQueue');
  }
}
