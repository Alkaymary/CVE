import { IsBoolean, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';

export class CreateDastAuthProfileDto {
  @IsString() @MaxLength(100) name: string;
  @IsUrl({ require_tld: false }) loginUrl: string;
  @IsString() @MaxLength(300) usernameSelector: string;
  @IsString() @MaxLength(300) passwordSelector: string;
  @IsOptional() @IsString() @MaxLength(300) submitSelector?: string;
  @IsOptional() @IsString() @MaxLength(300) successSelector?: string;
  @IsString() @MaxLength(500) username: string;
  @IsString() @MaxLength(1000) password: string;
  @IsOptional() @IsBoolean() enabled?: boolean;
}
