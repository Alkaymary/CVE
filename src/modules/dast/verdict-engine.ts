import { Evidence, ScanFinding, ZapAlert } from './dast.types';
import { redactText, redactUrl } from './scan-policy';

/** Scanner confidence is metadata, never permission to declare a confirmed CVE. */
export function assessZapAlert(alert: ZapAlert, evidence: Evidence, proof: Evidence | null = null): ScanFinding {
  const confirmed = alert.pluginId === '40012' && proof?.source === 'browser' && !!proof.canary;
  return {
    key: `zap:${alert.pluginId}:${alert.url}:${alert.param || ''}`,
    kind: 'dast', cveId: null, ruleId: alert.pluginId,
    title: redactText(alert.name, 300), severity: alert.risk.toLowerCase(),
    verdict: confirmed ? 'confirmed' : 'candidate',
    reason: confirmed ? 'Reviewed reflected-XSS verifier observed unique browser canary execution.' : 'ZAP alert requires independent verification; scanner confidence alone is not proof.',
    url: redactUrl(alert.url), parameter: alert.param ? redactText(alert.param, 200) : null,
    evidence: proof ? [evidence, proof] : [evidence], scannerConfidence: alert.confidence,
    solution: alert.solution ? redactText(alert.solution, 2000) : null,
  };
}

export function versionVerdict(inRange: boolean | null): 'version_match' | 'candidate' | 'inconclusive' {
  return inRange === true ? 'version_match' : inRange === null ? 'candidate' : 'inconclusive';
}
