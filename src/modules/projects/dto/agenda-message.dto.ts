import { IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * The text of one agenda message. Attachments arrive as multipart files beside
 * this body, so the DTO only owns the words; a message may be text, files, or
 * both, and the service refuses one that carries neither.
 */
export class AgendaMessageDto {
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  body?: string;
}
