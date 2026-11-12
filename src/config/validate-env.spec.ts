import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  productionConfigProblems,
  twoFactorKeyDecision,
  validateEnvironment,
} from './validate-env';

const REQUIRED = [
  'JWT_SECRET',
  'CONSOLE_JWT_SECRET',
  'ENCRYPTION_SECRET_KEY',
  'ADMIN_PASS',
] as const;

const STRONG: Record<string, string> = {
  JWT_SECRET: 'a'.repeat(48),
  CONSOLE_JWT_SECRET: 'b'.repeat(48),
  TWO_FACTOR_ENCRYPTION_KEY: 'c'.repeat(48),
  ENCRYPTION_SECRET_KEY: 'd'.repeat(48),
  ADMIN_PASS: 'correct-horse-battery-staple',
};

describe('production configuration gate', () => {
  it('leaves a development environment untouched', () => {
    const env = { NODE_ENV: 'development' };
    assert.equal(validateEnvironment(env), env);
    assert.equal(productionConfigProblems(env).length, REQUIRED.length);
  });

  it('accepts a complete production environment', () => {
    const env = { NODE_ENV: 'production', ...STRONG };
    assert.equal(validateEnvironment(env), env);
    assert.deepEqual(productionConfigProblems(env), []);
  });

  it('refuses to start and reports every missing key at once', () => {
    assert.throws(
      () => validateEnvironment({ NODE_ENV: 'production' }),
      (error: Error) => {
        for (const key of REQUIRED) {
          assert.match(error.message, new RegExp(key), `the message names ${key}`);
        }
        assert.match(error.message, /Refusing to start in production/);
        assert.match(error.message, /\.env\.example/);
        assert.equal(error.message.includes(STRONG.JWT_SECRET), false);
        return true;
      },
    );
  });

  it('rejects the development admin password and never echoes a secret value', () => {
    const env = { NODE_ENV: 'production', ...STRONG, ADMIN_PASS: 'admin123' };
    assert.throws(
      () => validateEnvironment(env),
      (error: Error) => {
        assert.match(error.message, /ADMIN_PASS is still a known development default/);
        assert.equal(error.message.includes(STRONG.JWT_SECRET), false);
        assert.equal(error.message.includes(env.ADMIN_PASS), false);
        return true;
      },
    );
  });

  it('rejects a short signing key', () => {
    const env = { NODE_ENV: 'production', ...STRONG, JWT_SECRET: 'short' };
    assert.throws(() => validateEnvironment(env), /JWT_SECRET is shorter than 32 characters/);
  });

  it('keeps the console realm on its own signing key', () => {
    const env = {
      NODE_ENV: 'production',
      ...STRONG,
      CONSOLE_JWT_SECRET: STRONG.JWT_SECRET,
    };
    assert.throws(() => validateEnvironment(env), /must differ from JWT_SECRET/);
  });

  it('does not block a fresh install on the optional two-factor key', () => {
    const env = { NODE_ENV: 'production', ...STRONG, TWO_FACTOR_ENCRYPTION_KEY: '' };
    assert.equal(validateEnvironment(env), env);
  });
});

describe('two-factor key decision', () => {
  it('refuses to start when enrolled accounts cannot be decrypted', () => {
    const decision = twoFactorKeyDecision('', 3);
    assert.ok(decision.fatal, 'a deployment with enrolments must not start without the key');
    assert.match(decision.fatal, /3 account\(s\)/);
    assert.match(decision.fatal, /historical value/);
  });

  it('warns but starts when nothing is enrolled yet', () => {
    const decision = twoFactorKeyDecision('', 0);
    assert.equal(decision.fatal, undefined);
    assert.match(decision.warning ?? '', /before the first authenticator/);
  });

  it('accepts a strong dedicated key silently', () => {
    assert.deepEqual(twoFactorKeyDecision('e'.repeat(48), 3), {});
  });

  it('accepts the historical development material so existing enrolments survive', () => {
    const decision = twoFactorKeyDecision('cvem-dev-secret-change-me', 2);
    assert.equal(decision.fatal, undefined, 'compatibility must not be blocked');
    assert.match(decision.warning ?? '', /historical development material/);
  });
});
