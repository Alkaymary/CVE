import { Type } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { PaginationDto } from '../../../common/pagination.dto';

export const CVE_SORT_FIELDS = ['risk', 'modified', 'published'] as const;

export type CveSortField = (typeof CVE_SORT_FIELDS)[number];

export class QueryCvesDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'])
  severity?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1990)
  year?: number;

  @IsOptional()
  @IsString()
  vendor?: string;

  @IsOptional()
  @IsString()
  product?: string;

  @IsOptional()
  @IsIn(CVE_SORT_FIELDS)
  sort?: CveSortField;

  @IsOptional()
  @IsDateString()
  publishedAfter?: string;

  @IsOptional()
  @IsDateString()
  modifiedAfter?: string;
}