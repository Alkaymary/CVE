import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { PaginationDto } from '../../../common/pagination.dto';

export const FINDING_SORT_FIELDS = ['priority', 'severity', 'newest', 'asset', 'cve'] as const;

export type FindingSortField = (typeof FINDING_SORT_FIELDS)[number];

export class QueryFindingsDto extends PaginationDto {
  /** Comma separated severity filter, e.g. `critical,high`. */
  @IsOptional()
  @IsString()
  severity?: string;

  @IsOptional()
  @IsIn(['open', 'triaged', 'mitigated', 'closed'])
  status?: string;

  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  assetId?: number;

  /** Only findings matched by a known vulnerable version. */
  @IsOptional()
  @IsIn(['true', 'false'])
  confirmed?: string;

  @IsOptional()
  @IsIn(['critical', 'high', 'medium', 'low'])
  criticality?: string;

  /** Published within the last N days. */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3650)
  days?: number;

  @IsOptional()
  @IsIn(FINDING_SORT_FIELDS)
  sort?: FindingSortField;

  /** Only show this exposure band. */
  @IsOptional()
  @IsIn(['critical', 'high', 'medium', 'low', 'minimal'])
  band?: string;
}