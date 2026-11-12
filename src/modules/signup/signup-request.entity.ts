import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/**
 * A pending self-serve signup. Nothing is provisioned until the token is
 * redeemed: this row holds the password hash (never the password) and a hash of
 * the verification token, so a database leak cannot activate an account.
 */
@Entity('signup_requests')
export class SignupRequestEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ type: 'varchar', length: 32 })
  username: string;

  @Column({ type: 'varchar', length: 254 })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 220 })
  passwordHash: string;

  @Column({ name: 'display_name', type: 'varchar', length: 100, default: '' })
  displayName: string;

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

  @Column({ name: 'business_address', type: 'text', nullable: true })
  businessAddress: string | null;

  @Column({ name: 'business_website', type: 'varchar', length: 200, nullable: true })
  businessWebsite: string | null;

  @Column({ name: 'business_phone', type: 'varchar', length: 32, nullable: true })
  businessPhone: string | null;

  @Column({ name: 'plan_code', type: 'varchar', length: 32, default: 'free' })
  planCode: string;

  @Column({ name: 'workspace_name', type: 'varchar', length: 120 })
  workspaceName: string;

  @Index({ unique: true })
  @Column({ name: 'token_hash', type: 'varchar', length: 64 })
  tokenHash: string;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  @Column({ name: 'consumed_at', type: 'timestamptz', nullable: true })
  consumedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
