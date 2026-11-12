import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateTopologyCanvasSettingsDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  representationName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(45_000)
  logoDataUrl?: string | null;
}
