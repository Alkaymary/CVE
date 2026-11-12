import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { DOCUMENT_CATEGORIES, DocumentCategory } from '../../../core/entities/project-document.entity';

/**
 * The words around an uploaded file. The file itself arrives as multipart, so
 * the DTO only owns the title, the category and the note; the title falls back
 * to the file name when it is left empty.
 */
export class UploadDocumentDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsIn(DOCUMENT_CATEGORIES)
  category?: DocumentCategory;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;
}
