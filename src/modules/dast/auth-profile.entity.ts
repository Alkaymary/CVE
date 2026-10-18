import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';

@Entity('dast_auth_profiles')
@Index(['assetId', 'name'], { unique: true })
export class DastAuthProfileEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index() @Column({ name: 'asset_id', type: 'int' }) assetId: number;
  @ManyToOne(() => AssetEntity, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'asset_id' }) asset: AssetEntity;
  @Column({ type: 'varchar', length: 100 }) name: string;
  @Column({ name: 'login_url', type: 'text' }) loginUrl: string;
  @Column({ name: 'username_selector', type: 'varchar', length: 300 }) usernameSelector: string;
  @Column({ name: 'password_selector', type: 'varchar', length: 300 }) passwordSelector: string;
  @Column({ name: 'submit_selector', type: 'varchar', length: 300, nullable: true }) submitSelector: string | null;
  @Column({ name: 'success_selector', type: 'varchar', length: 300, nullable: true }) successSelector: string | null;
  @Column({ name: 'username_ciphertext', type: 'text' }) usernameCiphertext: string;
  @Column({ name: 'password_ciphertext', type: 'text' }) passwordCiphertext: string;
  @Column({ type: 'boolean', default: true }) enabled: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
