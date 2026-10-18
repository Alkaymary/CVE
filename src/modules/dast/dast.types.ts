export type VerificationVerdict = 'candidate' | 'version_match' | 'confirmed' | 'not_affected' | 'inconclusive';
export type ScanStatus = 'queued' | 'discovering' | 'passive' | 'active' | 'evaluating' | 'completed' | 'partial' | 'failed' | 'cancelled';
export const RUNNING_STATES: ScanStatus[] = ['discovering', 'passive', 'active', 'evaluating'];
export const TERMINAL_STATES: ScanStatus[] = ['completed', 'partial', 'failed', 'cancelled'];

export interface ScanProfile {
  mode: 'passive' | 'active';
  fullScan?: boolean;
  scopePath: string;
  excludedPaths: string[];
  maxPages: number;
  maxDurationSeconds: number;
  activeRules: string[];
  engineKeys?: string[];
  authProfileId?: string;
  vaultSecretId?: string;
}

export interface ScanCoverage {
  visited: string[];
  failed: Array<{ url: string; reason: string }>;
  blockedRequests: number;
  pageLimitReached: boolean;
  authenticated: boolean;
  formsSubmitted: boolean;
  activeProgress: number | null;
  alertsTruncated: boolean;
}

export interface Evidence {
  source: 'inventory' | 'zap' | 'browser';
  observedAt: string;
  requestUrl?: string;
  method?: string;
  status?: number;
  expected?: string;
  observed: string;
  messageId?: string;
  responseSha256?: string;
  responseHeaders?: Record<string, string>;
  canary?: string;
}

export interface ScanFinding {
  key: string;
  kind: 'cve' | 'dast';
  cveId: string | null;
  ruleId: string | null;
  title: string;
  severity: string;
  verdict: VerificationVerdict;
  reason: string;
  url: string | null;
  parameter: string | null;
  evidence: Evidence[];
  scannerConfidence: string | null;
  solution: string | null;
}

export interface ZapAlert {
  id: string;
  pluginId: string;
  alertRef?: string;
  name: string;
  risk: string;
  confidence: string;
  url: string;
  param?: string;
  attack?: string;
  evidence?: string;
  other?: string;
  messageId?: string;
  solution?: string;
}

export interface FormProof {
  url: string;
  method: string;
  parameter: string;
  kind: 'sqli';
  observed: string;
  canary: string;
}
