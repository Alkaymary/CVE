export type EngineKey = 'xss' | 'sqli' | 'dos' | 'ddos' | 'race_condition' | 'idor' | 'bola';
export type EngineRunStatus = 'queued' | 'running' | 'completed' | 'skipped' | 'unsupported' | 'failed';

export interface EngineDefinition {
  key: EngineKey;
  name: string;
  requiresAuth: boolean;
  requiresStaging: boolean;
  defaultEnabled: boolean;
  activeByDefault: boolean;
  proof: string;
}

export const ENGINE_DEFINITIONS: EngineDefinition[] = [
  { key: 'xss', name: 'Cross-site scripting', requiresAuth: false, requiresStaging: false, defaultEnabled: true, activeByDefault: true, proof: 'Browser canary execution' },
  { key: 'sqli', name: 'SQL injection', requiresAuth: false, requiresStaging: false, defaultEnabled: true, activeByDefault: true, proof: 'Differential response or reviewed form proof' },
  { key: 'dos', name: 'Denial of service', requiresAuth: false, requiresStaging: true, defaultEnabled: false, activeByDefault: false, proof: 'Bounded resource-impact reproduction in lab/staging' },
  { key: 'ddos', name: 'Distributed denial of service', requiresAuth: false, requiresStaging: true, defaultEnabled: false, activeByDefault: false, proof: 'External authorized load-test evidence only' },
  { key: 'race_condition', name: 'Race condition', requiresAuth: true, requiresStaging: true, defaultEnabled: false, activeByDefault: false, proof: 'Repeated concurrent state violation' },
  { key: 'idor', name: 'Insecure direct object reference', requiresAuth: true, requiresStaging: false, defaultEnabled: false, activeByDefault: false, proof: 'Role A reads Role B resource' },
  { key: 'bola', name: 'Broken object-level authorization', requiresAuth: true, requiresStaging: false, defaultEnabled: false, activeByDefault: false, proof: 'Authorized role crosses object boundary' },
];

export const ALL_ENGINE_KEYS: EngineKey[] = ENGINE_DEFINITIONS.map((engine) => engine.key);
