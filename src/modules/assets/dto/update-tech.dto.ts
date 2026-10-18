import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateTechDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  version?: string;
}