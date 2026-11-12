export interface AppConfig {
  /**
   * Application-level encryption key. Used for secrets stored by the delivery
   * layer (for example Telegram bot tokens). Previously named DAST_SECRET_KEY;
   * existing deployments must set ENCRYPTION_SECRET_KEY to the same value to
   * keep decrypting previously stored secrets.
   */
  encryption: {
    secretKey: string;
  };
  workspace: {
    defaultName: string;
  };
  /**
   * Department data routing (ADR-0032). Off by default: until the legacy rows are
   * reconciled into each department schema, switching it on would show data that is
   * older than what the control tables hold.
   */
  tenancy: {
    schemaRouting: boolean;
  };
  port: number;
  /**
   * HTTP edge behaviour. CORS is closed by default: the browser UI is served from
   * the same origin as the API, so an empty list needs no cross-origin grant.
   */
  http: {
    corsOrigins: string[];
    /**
     * Express `trust proxy` value. Left `false` unless a reverse proxy really
     * terminates the connection, because trusting a header lets a client forge
     * the address recorded in the audit trail.
     */
    trustProxy: boolean | number | string;
  };
  auth: {
    jwtSecret: string;
    jwtExpiresIn: string;
    adminUser: string;
    adminPass: string;
    twoFactorEncryptionKey: string;
    twoFactorIssuer: string;
    /**
     * Failed password attempts are counted per account and per client address.
     * The lock is held in memory: see ADR-0034 for why it is not a table yet.
     */
    loginThrottle: {
      maxAttempts: number;
      ipMaxAttempts: number;
      windowMs: number;
      lockMs: number;
      maxEntries: number;
    };
  };
  /**
   * Master console (site/) identity, deliberately separate from the application
   * accounts: its own signing key, its own login route and its own realm.
   */
  console: {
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
    timeoutMs: number;
  };
  redhat: {
    baseUrl: string;
    timeoutMs: number;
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
  email: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
    from: string;
    timeoutMs: number;
  };
  /**
   * Bot API delivery for Telegram integration subscriptions. An empty token disables
   * sending, matching the SMTP disable behaviour of an empty host.
   */
  telegram: {
    botToken: string;
    apiBase: string;
    timeoutMs: number;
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
  encryption: {
    secretKey: process.env.ENCRYPTION_SECRET_KEY ?? '',
  },
  workspace: {
    defaultName: process.env.DEFAULT_WORKSPACE_NAME ?? '',
  },
  tenancy: {
    schemaRouting: (process.env.TENANT_SCHEMA_ROUTING ?? 'false') === 'true',
  },
  port: parseInt(process.env.PORT ?? '3000', 10),
  http: {
    corsOrigins: (process.env.CORS_ORIGINS ?? '')
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
    trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET ?? '',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '12h',
    adminUser: process.env.ADMIN_USER ?? 'admin',
    adminPass: process.env.ADMIN_PASS ?? 'admin123',
    twoFactorEncryptionKey: process.env.TWO_FACTOR_ENCRYPTION_KEY ?? '',
    twoFactorIssuer: (process.env.TWO_FACTOR_ISSUER ?? 'CVEM').trim() || 'CVEM',
    loginThrottle: {
      maxAttempts: Math.min(Math.max(parseInt(process.env.AUTH_LOGIN_MAX_ATTEMPTS ?? '8', 10), 1), 100),
      ipMaxAttempts: Math.min(
        Math.max(parseInt(process.env.AUTH_LOGIN_IP_MAX_ATTEMPTS ?? '30', 10), 1),
        1000,
      ),
      windowMs: Math.max(parseInt(process.env.AUTH_LOGIN_WINDOW_MS ?? '900000', 10), 10_000),
      lockMs: Math.max(parseInt(process.env.AUTH_LOGIN_LOCK_MS ?? '900000', 10), 10_000),
      maxEntries: Math.min(
        Math.max(parseInt(process.env.AUTH_LOGIN_MAX_ENTRIES ?? '20000', 10), 100),
        1_000_000,
      ),
    },
  },
  console: {
    jwtSecret: process.env.CONSOLE_JWT_SECRET ?? '',
    jwtExpiresIn: process.env.CONSOLE_JWT_EXPIRES_IN ?? '8h',
    adminUser: process.env.CONSOLE_ADMIN_USER ?? '',
    adminPass: process.env.CONSOLE_ADMIN_PASS ?? '',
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
    timeoutMs: Math.min(Math.max(parseInt(process.env.NVD_TIMEOUT_MS ?? '60000', 10), 15000), 180000),
  },
  redhat: {
    baseUrl: process.env.REDHAT_BASE_URL ?? 'https://access.redhat.com/hydra/rest/securitydata/cve.json',
    timeoutMs: Math.min(Math.max(parseInt(process.env.REDHAT_TIMEOUT_MS ?? '120000', 10), 15000), 600000),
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
  email: {
    host: process.env.SMTP_HOST ?? '',
    port: Math.min(Math.max(parseInt(process.env.SMTP_PORT ?? '587', 10), 1), 65535),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? '',
    timeoutMs: Math.min(Math.max(parseInt(process.env.SMTP_TIMEOUT_MS ?? '10000', 10), 1000), 120000),
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN ?? '',
    apiBase: (process.env.TELEGRAM_API_BASE ?? 'https://api.telegram.org').replace(/\/+$/, ''),
    timeoutMs: Math.min(Math.max(parseInt(process.env.TELEGRAM_TIMEOUT_MS ?? '10000', 10), 1000), 120000),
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

/**
 * `trust proxy` accepts what Express accepts: a boolean, a hop count, or an
 * address/CIDR list. Anything unrecognised stays `false`, which is the safe
 * default — a wrong guess here makes the audit trail's client address spoofable.
 */
function parseTrustProxy(raw: string | undefined): boolean | number | string {
  const value = (raw ?? '').trim();
  if (!value || value === 'false') return false;
  if (value === 'true') return true;
  if (/^\d+$/.test(value)) return parseInt(value, 10);
  return value;
}
