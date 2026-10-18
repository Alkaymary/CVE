import { IsEnum, IsOptional, IsString } from 'class-validator';
import { VulnStatus } from '../../../core/entities/asset-vuln.entity';

export class UpdateAssetVulnDto {
  @IsOptional()
  @IsEnum(VulnStatus)
  status?: VulnStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}