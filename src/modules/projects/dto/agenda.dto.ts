import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import {
  AGENDA_KINDS,
  AGENDA_PRIORITIES,
  AGENDA_STATUSES,
  AgendaKind,
  AgendaPriority,
  AgendaStatus,
} from '../../../core/entities/project-agenda-item.entity';

const CVE_REFERENCE = /^CVE-\d{4}-\d{4,}$/;

export class CreateAgendaItemDto {
  @IsOptional()
  @IsIn(AGENDA_KINDS)
  kind?: AgendaKind;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string | null;

  @IsOptional()
  @IsIn(AGENDA_PRIORITIES)
  priority?: AgendaPriority;

  @IsOptional()
  @IsIn(AGENDA_STATUSES)
  status?: AgendaStatus;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  assigneeUserIds?: number[];

  /** ISO date or date-time; the client sends `YYYY-MM-DD` or a full timestamp. */
  @IsOptional()
  @IsISO8601({ strict: false })
  dueAt?: string | null;

  @IsOptional()
  @IsISO8601({ strict: false })
  startsAt?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  assetIds?: number[];

  @IsOptional()
  @IsString()
  @MaxLength(40)
  @Matches(CVE_REFERENCE, { message: 'cveId must look like CVE-2024-12345' })
  cveId?: string | null;
}

export class UpdateAgendaItemDto {
  @IsOptional()
  @IsIn(AGENDA_KINDS)
  kind?: AgendaKind;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string | null;

  @IsOptional()
  @IsIn(AGENDA_PRIORITIES)
  priority?: AgendaPriority;

  @IsOptional()
  @IsIn(AGENDA_STATUSES)
  status?: AgendaStatus;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  assigneeUserIds?: number[];

  @IsOptional()
  @IsISO8601({ strict: false })
  dueAt?: string | null;

  @IsOptional()
  @IsISO8601({ strict: false })
  startsAt?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  assetIds?: number[];

  @IsOptional()
  @IsString()
  @MaxLength(40)
  @Matches(CVE_REFERENCE, { message: 'cveId must look like CVE-2024-12345' })
  cveId?: string | null;
}
