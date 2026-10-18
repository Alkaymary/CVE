import { ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { ENGINE_DEFINITIONS } from './engine.types';

export class StartScanDto {
  @IsOptional() @IsString() @MaxLength(100) name = 'Default';
  @IsOptional() @IsIn(['passive', 'active']) mode: 'passive' | 'active' = 'passive';
  @IsOptional() @IsBoolean() fullScan = false;
  @IsOptional() @IsString() @MaxLength(300) @Matches(/^\/(?!\/)/) scopePath = '/';
  @IsOptional() @IsArray() @ArrayMaxSize(20) @IsString({ each: true }) @MaxLength(200, { each: true })
  @Matches(/^\/(?!\/)/, { each: true }) excludedPaths: string[] = [];
  @IsOptional() @IsInt() @Min(1) @Max(500) maxPages = 15;
  @IsOptional() @IsInt() @Min(60) @Max(1800) maxDurationSeconds = 300;
  @IsOptional() @IsArray() @ArrayMaxSize(2) @ArrayUnique() @IsIn(['40012', '40018'], { each: true }) activeRules: string[] = [];
  @IsOptional() @IsArray() @ArrayUnique() @IsIn(ENGINE_DEFINITIONS.map((engine) => engine.key), { each: true }) engineKeys?: string[];
  @IsOptional() @IsString() authProfileId?: string;
  @IsOptional() @IsString() vaultSecretId?: string;
}
