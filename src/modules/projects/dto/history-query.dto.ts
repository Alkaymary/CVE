import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { HISTORY_PERIODS, HistoryPeriod } from '../projects.service';

/** Query for the project vulnerability history. */
export class HistoryQueryDto {
  /** `today`, `week` or `month`; the widest window is 30 days including today. */
  @IsOptional()
  @IsIn(HISTORY_PERIODS)
  period?: HistoryPeriod;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  pageSize?: number;
}
