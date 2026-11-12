import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PERSON_CONTACT_PREFERENCES, PERSON_OWNER_TYPES } from '../../../core/entities/person.entity';
import { PROJECT_MEMBER_ROLES } from '../../../core/entities/project-member.entity';

export class CreatePersonDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  fullName: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  personalPhone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  workPhone?: string | null;

  @IsOptional()
  @IsEmail()
  @MaxLength(320)
  email?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  jobTitle?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  department?: string | null;

  @IsOptional()
  @IsIn(PERSON_OWNER_TYPES)
  ownerType?: 'business' | 'technical' | 'security';

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  responsibility?: string | null;

  @IsOptional()
  @IsIn(PERSON_CONTACT_PREFERENCES)
  contactPreference?: 'email' | 'phone';

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePersonDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  fullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  personalPhone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  workPhone?: string | null;

  @IsOptional()
  @IsEmail()
  @MaxLength(320)
  email?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  jobTitle?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  department?: string | null;

  @IsOptional()
  @IsIn(PERSON_OWNER_TYPES)
  ownerType?: 'business' | 'technical' | 'security';

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  responsibility?: string | null;

  @IsOptional()
  @IsIn(PERSON_CONTACT_PREFERENCES)
  contactPreference?: 'email' | 'phone';

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class AddOwnerDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  personId: number;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}

export class UpdateOwnerDto {
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  /** When set, controls whether this owner receives finding-on-asset emails. */
  @IsOptional()
  @IsBoolean()
  receivesFindingAlerts?: boolean;
}

export class AddMemberDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId: number;

  @IsOptional()
  @IsIn(PROJECT_MEMBER_ROLES)
  role?: 'admin' | 'manager' | 'analyst' | 'viewer';
}
