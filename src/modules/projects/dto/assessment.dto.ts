import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import {
  ASSESSMENT_KINDS,
  ASSESSMENT_STATUSES,
  AssessmentKind,
  AssessmentStatus,
} from '../../../core/entities/project-assessment.entity';

/** A shared base so create and update can never drift apart on a field. */
class AssessmentFieldsDto {
  @IsOptional()
  @IsIn(ASSESSMENT_KINDS)
  kind?: AssessmentKind;

  @IsOptional()
  @IsIn(ASSESSMENT_STATUSES)
  status?: AssessmentStatus;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  authorizationRef?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  authorizedBy?: string | null;

  /** ISO date or date-time; the client sends `YYYY-MM-DD` or a full timestamp. */
  @IsOptional()
  @IsISO8601({ strict: false })
  validFrom?: string | null;

  @IsOptional()
  @IsISO8601({ strict: false })
  validTo?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  notes?: string | null;

  /** Replaced as a whole set, never merged, so an edit cannot leave orphans. */
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  assetIds?: number[];

  /** The accounts delivering the engagement, replaced as a whole set. */
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  assessorUserIds?: number[];
}

export class CreateAssessmentDto extends AssessmentFieldsDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;
}

export class UpdateAssessmentDto extends AssessmentFieldsDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name?: string;
}
