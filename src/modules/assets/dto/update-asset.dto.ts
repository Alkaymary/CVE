import { IsIn, IsInt, IsIP, IsOptional, IsString, MaxLength, IsUrl } from 'class-validator';
import { AssetStatus } from '../../../core/entities/asset.entity';

export class UpdateAssetDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  vendor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  product?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  version?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  @IsUrl()
  url?: string;

  @IsOptional()
  @IsIP()
  ipAddress?: string | null;

  @IsOptional()
  @IsIn(['low', 'medium', 'high', 'critical'])
  criticality?: string;

  @IsOptional()
  @IsIn([AssetStatus.ACTIVE, AssetStatus.SUSPENDED])
  status?: AssetStatus;

  /** Move the asset to another project of the same department; null clears it. */
  @IsOptional()
  @IsInt()
  projectId?: number | null;

  /** Reparent a host under another asset of the same department; null makes it top-level. */
  @IsOptional()
  @IsInt()
  parentAssetId?: number | null;
}
