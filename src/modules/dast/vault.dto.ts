import { IsBoolean, IsIn, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import { VaultSecretType } from './vault.entity';

export class CreateVaultSecretDto {
  @IsString() @MaxLength(100) name: string;
  @IsIn(['browser_login', 'browser_script', 'cookies', 'headers', 'endpoint']) type: VaultSecretType;
  @IsObject() value: Record<string, unknown>;
  @IsOptional() @IsObject() metadata?: Record<string, unknown>;
  @IsOptional() @IsBoolean() enabled?: boolean;
}
