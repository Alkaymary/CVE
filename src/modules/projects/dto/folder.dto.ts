import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateProjectFolderDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;
}

export class UpdateProjectFolderDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name?: string;
}
