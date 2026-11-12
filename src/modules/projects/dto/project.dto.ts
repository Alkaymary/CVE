import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { PROJECT_STATUSES } from '../../../core/entities/project.entity';

export class CreateProjectDto {
  /** Short code, for example PAY-GW. Unique inside the department. */
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  @Matches(/^[A-Za-z0-9][A-Za-z0-9 _-]*$/, {
    message: 'key may contain letters, digits, spaces, hyphens and underscores only',
  })
  key: string;

  @IsString()
  @MinLength(2)
  @MaxLength(160)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsInt()
  ownerUserId?: number | null;

  /** PNG, JPEG or WebP data URL, at most 200 KB encoded. Null clears it. */
  @IsOptional()
  @IsString()
  @MaxLength(200_000)
  logoDataUrl?: string | null;

  /** Move the project into a folder of the same department; null ungroups it. */
  @IsOptional()
  @IsInt()
  folderId?: number | null;
}

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsInt()
  ownerUserId?: number | null;

  @IsIn(PROJECT_STATUSES)
  @IsOptional()
  status?: (typeof PROJECT_STATUSES)[number];

  /** PNG, JPEG or WebP data URL, at most 200 KB encoded. Null clears it. */
  @IsOptional()
  @IsString()
  @MaxLength(200_000)
  logoDataUrl?: string | null;

  /** Move the project into a folder of the same department; null ungroups it. */
  @IsOptional()
  @IsInt()
  folderId?: number | null;

  /**
   * Named department SMTP server that sends finding-alert mail for this project.
   * Null clears the choice and falls back to the department default relay.
   */
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Type(() => Number)
  @IsInt()
  smtpServerId?: number | null;
}
