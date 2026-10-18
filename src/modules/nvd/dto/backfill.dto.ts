import { IsDateString, IsOptional } from 'class-validator';

export class BackfillDto {
  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}