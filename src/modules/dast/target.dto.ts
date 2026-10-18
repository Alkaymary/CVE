import { IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { ENGINE_DEFINITIONS } from './engine.types';

export class StartTargetScanDto {
  @IsIn(['passive', 'active']) mode: 'passive' | 'active' = 'active';
  @IsOptional() @IsBoolean() fullScan = false;
  @IsOptional() @IsString() scopePath = '/';
  @IsOptional() @IsInt() @Min(1) @Max(500) maxPages = 15;
  @IsOptional() @IsInt() @Min(60) @Max(1800) maxDurationSeconds = 300;
  @IsOptional() @IsArray() @IsString({ each: true }) activeRules: string[] = ['40012'];
  @IsOptional() @IsArray() @IsIn(ENGINE_DEFINITIONS.map((engine) => engine.key), { each: true }) engineKeys?: string[];
  @IsOptional() @IsString() authProfileId?: string;
  @IsOptional() @IsString() vaultSecretId?: string;
}
