export interface AppConfig {
  dast: {
    apiUrl: string;
    apiKey: string;
    proxyUrl: string;
    allowedOrigins: string[];
    allowAllAssets: boolean;
    activeEnabled: boolean;
    secretKey: string;
  };
  port: number;
  auth: {
    jwtSecret: string;
    jwtExpiresIn: string;
    adminUser: string;
    adminPass: string;
  };
  db: {
    host: string;
    port: number;
    user: string;
    password: string;
    name: string;
    synchronize: boolean;
  };
  nvd: {
    apiKey: string;
    delayMs: number;
    resultsPerPage: number;
  };
  /**
   * DeepSeek copilot (CVE analysis). Off by default: with no apiKey the
   * /api/ai endpoints report "not configured" and the UI disables the panel.
   */
  deepseek: {
    apiKey: string;
    baseUrl: string;
    model: string;
    timeoutMs: number;
  };
  sync: {
    staleMinutes: number;
    historyLimit: number;
  };
  /**
   * Integration layer (L4). Every knob has a working default so the layer runs with no
   * configuration at all; the env vars exist so an operator can widen the retry budget
   * or loosen the disable threshold without a code change.
   */
  delivery: {
    batchSize: number;
    maxAttempts: number;
    baseBackoffMs: number;
    maxBackoffMs: number;
    disableAfterFailures: number;
    staleMinutes: number;
    timeoutMs: number;
    maxTextLength: number;
    /**
     * Escape hatch for the SSRF guard: when true, a webhook may be registered on — and
     * delivered to — a private, loopback or link-local address. Only useful when the
     * receiver is genuinely on the same network; it re-opens access to cloud metadata
     * (169.254.169.254) and internal databases, so it defaults to false and the service
     * logs a warning at boot when it is enabled.
     */
    allowPrivateAddresses: boolean;
  };
}

export default (): AppConfig => ({
  dast: {
    apiUrl: process.env.ZAP_API_URL ?? 'http://127.0.0.1:8090',
    apiKey: process.env.ZAP_API_KEY ?? '',
    proxyUrl: process.env.ZAP_PROXY_URL ?? 'http://127.0.0.1:8090',
    allowedOrigins: (process.env.DAST_ALLOWED_ORIGINS ?? '').split(',').map((origin) => origin.trim()).filter(Boolean),
    allowAllAssets: process.env.DAST_ALLOW_ALL_ASSETS === 'true',
    activeEnabled: process.env.DAST_ACTIVE_ENABLED === 'true',
    secretKey: process.env.DAST_SECRET_KEY ?? '',
  },
  port: parseInt(process.env.PORT ?? '3000', 10),
  auth: {
    jwtSecret: process.env.JWT_SECRET ?? '',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '12h',
    adminUser: process.env.ADMIN_USER ?? 'admin',
    adminPass: process.env.ADMIN_PASS ?? 'admin123',
  },
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    user: process.env.DB_USER ?? 'cvem',
    password: process.env.DB_PASS ?? 'cvem',
    name: process.env.DB_NAME ?? 'cvem',
    synchronize: (process.env.DB_SYNC ?? 'true') !== 'false',
  },
  nvd: {
    apiKey: process.env.NVD_API_KEY ?? '',
    delayMs: parseInt(process.env.NVD_DELAY_MS ?? '6500', 10),
    resultsPerPage: Math.min(parseInt(process.env.NVD_RESULTS_PER_PAGE ?? '2000', 10), 2000),
  },
  deepseek: {
    apiKey: process.env.DEEPSEEK_API_KEY ?? '',
    baseUrl: process.env.DEEPSEEK_BASE_URL ?? 'https://api.deepseek.com',
    model: process.env.DEEPSEEK_MODEL ?? 'deepseek-chat',
    timeoutMs: Math.min(Math.max(parseInt(process.env.DEEPSEEK_TIMEOUT_MS ?? '120000', 10), 5000), 600000),
  },
  sync: {
    staleMinutes: Math.max(parseInt(process.env.SYNC_STALE_MINUTES ?? '30', 10), 1),
    historyLimit: Math.min(Math.max(parseInt(process.env.SYNC_HISTORY_LIMIT ?? '50', 10), 1), 200),
  },
  delivery: {
    batchSize: Math.min(Math.max(parseInt(process.env.DELIVERY_BATCH_SIZE ?? '20', 10), 1), 200),
    maxAttempts: Math.min(Math.max(parseInt(process.env.DELIVERY_MAX_ATTEMPTS ?? '8', 10), 1), 50),
    baseBackoffMs: Math.max(parseInt(process.env.DELIVERY_BASE_BACKOFF_MS ?? '30000', 10), 1_000),
    // An hour: long enough for a receiver's daily maintenance window, short enough that
    // a message is not effectively abandoned while the receiver is still down.
    maxBackoffMs: Math.max(parseInt(process.env.DELIVERY_MAX_BACKOFF_MS ?? '3600000', 10), 1_000),
    disableAfterFailures: Math.min(
      Math.max(parseInt(process.env.DELIVERY_DISABLE_AFTER ?? '20', 10), 1),
      10_000,
    ),
    staleMinutes: Math.max(parseInt(process.env.DELIVERY_STALE_MINUTES ?? '15', 10), 1),
    timeoutMs: Math.min(Math.max(parseInt(process.env.DELIVERY_TIMEOUT_MS ?? '10000', 10), 100), 120_000),
    maxTextLength: Math.min(Math.max(parseInt(process.env.DELIVERY_MAX_TEXT ?? '1000', 10), 100), 20_000),
    allowPrivateAddresses: (process.env.DELIVERY_ALLOW_PRIVATE_ADDRESSES ?? 'false') === 'true',
  },
});
