import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/** Application users. `admin` is platform-level; the rest act inside a department membership. */
export const USER_ROLES = ['admin', 'manager', 'analyst', 'viewer', 'auditor'] as const;

export type UserRole = (typeof USER_ROLES)[number];

@Entity('users')
@Index('users_realm_username_uniq', ['realm', 'username'], { unique: true })
@Index('users_realm_idx', ['realm'])
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * Which login surface this account belongs to (ADR-0028 addendum). `app`
   * accounts sign in at the application; `console` accounts sign in at the
   * master console. The realm is enforced at login and again by the guard, so a
   * console account cannot open an application session and vice versa.
   */
  @Column({ type: 'varchar', length: 16, default: 'app' })
  realm: string;

  /**
   * Parent account for sub-accounts. Null for top-level accounts. A manager can
   * create and govern only the accounts whose parent_user_id points at it.
   */
  @Index()
  @Column({ name: 'parent_user_id', type: 'int', nullable: true })
  parentUserId: number | null;


  @Column({ type: 'varchar', length: 32 })
  username: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 220 })
  passwordHash: string;

  @Column({ name: 'display_name', type: 'varchar', length: 100, default: '' })
  displayName: string;

  /** Contact email for self-serve accounts; null for accounts created by an operator. */
  @Column({ type: 'varchar', length: 254, nullable: true })
  email: string | null;

  @Column({ name: 'first_name', type: 'varchar', length: 60, nullable: true })
  firstName: string | null;

  @Column({ name: 'last_name', type: 'varchar', length: 60, nullable: true })
  lastName: string | null;

  @Column({ name: 'birth_date', type: 'date', nullable: true })
  birthDate: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  nationality: string | null;

  @Column({ name: 'address_line', type: 'text', nullable: true })
  addressLine: string | null;

  @Column({ type: 'varchar', length: 32, nullable: true })
  phone: string | null;

  /** Platform role only: `admin` (operator) or `member` (acts through a membership). */
  @Column({ type: 'varchar', length: 16, default: 'member' })
  role: string;


  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  /** Whether the user has confirmed an authenticator app enrollment. */
  @Column({ name: 'mfa_enabled', type: 'boolean', default: false })
  mfaEnabled: boolean;

  /** An administrator policy requiring MFA before the account can receive a session. */
  @Column({ name: 'mfa_required', type: 'boolean', default: false })
  mfaRequired: boolean;

  /** AES-GCM envelope for the active TOTP secret. Never returned by the API. */
  @Column({ name: 'mfa_secret_encrypted', type: 'varchar', length: 512, nullable: true })
  mfaSecretEncrypted: string | null;

  /** AES-GCM envelope for an unconfirmed enrollment. */
  @Column({ name: 'mfa_pending_secret_encrypted', type: 'varchar', length: 512, nullable: true })
  mfaPendingSecretEncrypted: string | null;

  /** Salted, one-way recovery-code hashes. Plaintext codes are returned only once. */
  @Column({ name: 'mfa_recovery_code_hashes', type: 'jsonb', default: () => "'[]'::jsonb" })
  mfaRecoveryCodeHashes: string[];

  /** Prevents reuse of a TOTP counter within its validity window. */
  @Column({ name: 'mfa_last_used_step', type: 'integer', default: 0 })
  mfaLastUsedStep: number;

  @Column({ name: 'mfa_failed_attempts', type: 'integer', default: 0 })
  mfaFailedAttempts: number;

  @Column({ name: 'mfa_locked_until', type: 'timestamptz', nullable: true })
  mfaLockedUntil: Date | null;

  /** Failed password attempts since the last success or lock (durable throttle, ADR-0034). */
  @Column({ name: 'login_failed_attempts', type: 'integer', default: 0 })
  loginFailedAttempts: number;

  /** Sign-in lock expiry for the durable throttle. Null when the account is not locked. */
  @Column({ name: 'login_locked_until', type: 'timestamptz', nullable: true })
  loginLockedUntil: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
