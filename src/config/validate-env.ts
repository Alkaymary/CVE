/**
 * Boot-time configuration gate (ADR-0034).
 *
 * Running with the development fallbacks is not a warning-level problem: the
 * fallbacks are public constants, so anyone who can reach the process can forge a
 * session. In production the process therefore refuses to start instead of
 * serving traffic under a known secret, and it reports every problem at once so
 * one restart fixes the whole list.
 *
 * The function is pure and side-effect free so the policy can be unit-tested
 * without booting Nest: it receives the raw environment and returns it, or throws.
 */

/** Values that ship in the repository, compose defaults, or obvious placeholders. */
const PLACEHOLDER_SECRETS = new Set([
  'admin123',
  'changeme',
  'change-me',
  'secret',
  'password',
  'cvem',
  'cvem-local-only-insecure-change-before-exposure',
  'cvem-dev-secret-change-me',
  'cvem-console-dev-secret-change-me',
]);

/** HS256 needs at least 256 bits of key material; shorter keys weaken the signature. */
const MIN_SECRET_LENGTH = 32;

const TWO_FACTOR_HINT =
  'Existing authenticator enrolments are encrypted with a key derived from JWT_SECRET '
  + '(or the built-in development constant when JWT_SECRET was empty). If any account has '
  + 'two-factor enabled, set TWO_FACTOR_ENCRYPTION_KEY to that exact historical value instead '
  + 'of generating a new one, otherwise those accounts cannot sign in.';

/**
 * Whether the two-factor key is acceptable right now.
 *
 * This one variable is decided by data as well as by environment. A fresh
 * deployment has nothing to decrypt, so refusing to start would block a safe
 * install for no benefit; a deployment with enrolled authenticators has data whose
 * key cannot be guessed, so starting with a new key would lock those accounts out.
 * The caller supplies the row count and acts on the verdict.
 */
export interface TwoFactorKeyDecision {
  /** Present when the process must refuse to start. */
  fatal?: string;
  /** Present when the process may start but the operator must act. */
  warning?: string;
}

export function twoFactorKeyDecision(
  configuredKey: string | null | undefined,
  enrolledAccounts: number,
): TwoFactorKeyDecision {
  const configured = (configuredKey ?? '').trim();
  if (enrolledAccounts > 0 && !configured) {
    return {
      fatal:
        `TWO_FACTOR_ENCRYPTION_KEY is not set, but ${enrolledAccounts} account(s) have two-factor enrolled. `
        + `${TWO_FACTOR_HINT} Start only after setting that value.`,
    };
  }
  if (!configured) {
    return {
      warning:
        'TWO_FACTOR_ENCRYPTION_KEY is not set, so the key is derived from JWT_SECRET. '
        + 'Set a dedicated key before the first authenticator is enrolled, and keep it stable afterwards.',
    };
  }
  if (PLACEHOLDER_SECRETS.has(configured.toLowerCase()) || configured.length < MIN_SECRET_LENGTH) {
    return {
      warning:
        'TWO_FACTOR_ENCRYPTION_KEY is short or is the historical development material. '
        + 'Existing enrolments keep working, but plan a rotation: re-encrypt the stored secrets, then replace the key.',
    };
  }
  return {};
}

export interface ConfigProblem {
  key: string;
  detail: string;
}

function isProduction(env: NodeJS.ProcessEnv): boolean {
  return (env.NODE_ENV ?? '').trim().toLowerCase() === 'production';
}

function valueOf(env: NodeJS.ProcessEnv, key: string): string {
  return (env[key] ?? '').trim();
}

/** Every reason the current environment is not fit for production, in one pass. */
export function productionConfigProblems(env: NodeJS.ProcessEnv): ConfigProblem[] {
  const problems: ConfigProblem[] = [];
  const requireSecret = (key: string, minLength: number, hint?: string): void => {
    const value = valueOf(env, key);
    if (!value) {
      problems.push({ key, detail: `is not set${hint ? `. ${hint}` : ''}` });
      return;
    }
    if (PLACEHOLDER_SECRETS.has(value.toLowerCase())) {
      problems.push({ key, detail: 'is still a known development default' });
      return;
    }
    if (value.length < minLength) {
      problems.push({ key, detail: `is shorter than ${minLength} characters` });
    }
  };

  requireSecret('JWT_SECRET', MIN_SECRET_LENGTH, 'Generate one with: openssl rand -base64 48');
  requireSecret(
    'CONSOLE_JWT_SECRET',
    MIN_SECRET_LENGTH,
    'It signs master-console sessions and must differ from JWT_SECRET',
  );
  requireSecret(
    'ENCRYPTION_SECRET_KEY',
    MIN_SECRET_LENGTH,
    'It seals stored transport secrets such as Telegram bot tokens',
  );
  requireSecret(
    'ADMIN_PASS',
    12,
    'It is the bootstrap password for the seeded administrator; a default one is a published credential',
  );

  const jwt = valueOf(env, 'JWT_SECRET');
  const consoleJwt = valueOf(env, 'CONSOLE_JWT_SECRET');
  if (jwt && consoleJwt && jwt === consoleJwt) {
    problems.push({
      key: 'CONSOLE_JWT_SECRET',
      detail: 'must differ from JWT_SECRET so the two identity realms stay separate',
    });
  }

  return problems;
}

/**
 * `ConfigModule` validate hook. Throws in production when the environment is
 * unsafe; in development it returns the environment untouched so local runs keep
 * working with the documented fallbacks.
 */
export function validateEnvironment(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  if (!isProduction(env)) return env;
  const problems = productionConfigProblems(env);
  if (problems.length === 0) return env;
  const lines = problems.map((problem) => `  - ${problem.key} ${problem.detail}`);
  throw new Error(
    [
      'Refusing to start in production: the configuration is missing or still uses development defaults.',
      ...lines,
      '',
      'Set these variables in the environment (or .env) and start again.',
      'See .env.example and docs/adr/0034-production-hardening.md.',
    ].join('\n'),
  );
}
