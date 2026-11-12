import { DataSource } from 'typeorm';
import { deriveTotpKey, rotateTotpEnvelope } from '../core/crypto/totp-envelope';

/**
 * Rotates the key that encrypts stored TOTP secrets (ADR-0034 follow-up).
 *
 * The key material is never guessed and never printed: the operator supplies the
 * old material (whatever was in force when the accounts enrolled — for a
 * deployment that never set `JWT_SECRET`, the compose default) and the new
 * material, and this tool re-encrypts each stored secret from one to the other.
 *
 *   OLD_TOTP_KEY=<historical material> NEW_TOTP_KEY=<fresh material> \
 *     docker compose exec -T app node dist/tools/rotate-two-factor-key.js        # dry run
 *   ... --apply                                                                    # write
 *
 * Dry-run is the default and writes nothing. `--apply` updates every row inside
 * one transaction and rolls back if any secret cannot be decrypted, so a half-rotated
 * database is impossible. After applying, set `TWO_FACTOR_ENCRYPTION_KEY` to the new
 * material and restart.
 */

interface RotatableUser {
  id: number;
  username: string;
  // The names match what `pg` returns for a plain SELECT, exactly — a previous
  // version read camelCase properties here, which were undefined, and therefore
  // wrote NULL over every secret while reporting success. Keep these in snake_case.
  mfa_secret_encrypted: string | null;
  mfa_pending_secret_encrypted: string | null;
}

function settingsFromEnv(): { host: string; port: number; username: string; password: string; database: string } {
  const port = Number(process.env.DB_PORT ?? '5432');
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error(`DB_PORT is not a valid port: ${process.env.DB_PORT ?? ''}`);
  }
  return {
    host: process.env.DB_HOST ?? 'localhost',
    port,
    username: process.env.DB_USER ?? 'cvem',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'cvem',
  };
}

function requireKey(name: string): string {
  const value = (process.env[name] ?? '').trim();
  if (!value) throw new Error(`${name} is required`);
  return value;
}

async function main(): Promise<void> {
  const apply = process.argv.includes('--apply');
  const oldMaterial = requireKey('OLD_TOTP_KEY');
  const newMaterial = requireKey('NEW_TOTP_KEY');
  const oldKey = deriveTotpKey(oldMaterial);
  const newKey = deriveTotpKey(newMaterial);

  const db = new DataSource({ type: 'postgres', ...settingsFromEnv(), entities: [], synchronize: false });
  await db.initialize();
  try {
    const users = (await db.query(
      `SELECT id, username, mfa_secret_encrypted, mfa_pending_secret_encrypted
       FROM users
       WHERE mfa_secret_encrypted IS NOT NULL OR mfa_pending_secret_encrypted IS NOT NULL
       ORDER BY id`,
    )) as RotatableUser[];

    if (users.length === 0) {
      console.log('No enrolled or pending two-factor secrets to rotate.');
      return;
    }

    const failures: string[] = [];
    const reencrypted = users.map((user) => {
      const active = user.mfa_secret_encrypted
        ? rotateTotpEnvelope(oldKey, newKey, user.mfa_secret_encrypted)
        : null;
      const pending = user.mfa_pending_secret_encrypted
        ? rotateTotpEnvelope(oldKey, newKey, user.mfa_pending_secret_encrypted)
        : null;
      if (user.mfa_secret_encrypted && active === null) {
        failures.push(`user ${user.id} (${user.username}): active secret does not decrypt with OLD_TOTP_KEY`);
      }
      if (user.mfa_pending_secret_encrypted && pending === null) {
        failures.push(`user ${user.id} (${user.username}): pending secret does not decrypt with OLD_TOTP_KEY`);
      }
      return { id: user.id, active, pending };
    });

    console.log(`accounts with stored secrets: ${users.length}`);
    console.log(`rotation ${apply ? 'APPLY' : 'DRY-RUN'} — failures: ${failures.length}`);
    for (const failure of failures) console.log(`  ${failure}`);
    if (failures.length > 0) {
      console.error('Aborting: one or more secrets cannot be decrypted with OLD_TOTP_KEY.');
      process.exitCode = 1;
      return;
    }

    if (!apply) {
      console.log('Dry run passed. Run again with --apply to write.');
      return;
    }

    await db.transaction(async (manager) => {
      for (const row of reencrypted) {
        await manager.query(
          `UPDATE users SET mfa_secret_encrypted = $1, mfa_pending_secret_encrypted = $2 WHERE id = $3`,
          [row.active, row.pending, row.id],
        );
      }
      // Self-check before commit: every affected row must still hold at least one
      // secret. If a mapping bug ever writes NULLs again, this rolls everything back
      // instead of committing a silent lockout.
      const affected = reencrypted.map((row) => row.id);
      const nulled = (await manager.query(
        `SELECT count(*)::int AS n FROM users
         WHERE id = ANY($1::int[])
           AND mfa_secret_encrypted IS NULL
           AND mfa_pending_secret_encrypted IS NULL`,
        [affected],
      )) as Array<{ n: number }>;
      if (nulled[0].n > 0) {
        throw new Error(`Refusing to commit: ${nulled[0].n} affected account(s) would be left without a secret`);
      }
    });
    console.log(`Re-encrypted ${reencrypted.length} account(s). Set TWO_FACTOR_ENCRYPTION_KEY to the new material and restart.`);
  } finally {
    await db.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
