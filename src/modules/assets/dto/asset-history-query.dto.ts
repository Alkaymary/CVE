import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { AssetActivityCategory } from '../../../core/entities/asset-activity.entity';

const ACTIVITY_CATEGORIES: AssetActivityCategory[] = [
  'asset', 'finding', 'technology', 'matching', 'scan', 'vault', 'authentication',
];

export class AssetHistoryQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  beforeId?: number;

  @IsOptional()
  @IsIn(ACTIVITY_CATEGORIES)
  category?: AssetActivityCategory;
}
