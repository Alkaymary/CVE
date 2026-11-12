import { IsIP, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class CreateAssetDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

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
  @IsUrl({ require_protocol: true, protocols: ['http', 'https'] })
  @MaxLength(500)
  url?: string;

  @IsOptional()
  @IsIP()
  ipAddress?: string;

  @IsOptional()
  @IsInt()
  serviceId?: number | null;

  @IsOptional()
  @IsInt()
  taskId?: number | null;

  /** Parent asset this host belongs to, for subdomains discovered under it. */
  @IsOptional()
  @IsInt()
  parentAssetId?: number | null;

  /** Assign the asset to a project of the same department. Omit for no project. */
  @IsOptional()
  @IsInt()
  projectId?: number | null;

  @IsOptional()
  @IsIn(['low', 'medium', 'high', 'critical'])
  criticality?: string;
}
