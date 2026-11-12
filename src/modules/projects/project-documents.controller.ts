import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Req,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { Permissions } from '../auth/decorators';
import { ScopeViewer } from '../auth/user-scope.service';
import { UploadDocumentDto } from './dto/document.dto';
import {
  MAX_DOCUMENT_BYTES,
  ProjectDocumentsService,
  ProjectDocumentView,
  ProjectDocumentsView,
  UploadedDocumentFile,
} from './project-documents.service';

type ViewerRequest = { user: ScopeViewer };

/**
 * The project document binder. Reading and downloading need project access;
 * uploading and deleting need `projects:manage`, because these files are the
 * engagement record rather than a conversation.
 */
@Controller('projects')
export class ProjectDocumentsController {
  constructor(private readonly documents: ProjectDocumentsService) {}

  @Permissions('projects:view')
  @Get(':id/documents')
  list(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<ProjectDocumentsView> {
    return this.documents.list(req.user, id);
  }

  @Permissions('projects:manage')
  @Post(':id/documents')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_DOCUMENT_BYTES, files: 1 } }))
  upload(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UploadDocumentDto,
    @UploadedFile() file: UploadedDocumentFile | undefined,
  ): Promise<ProjectDocumentView> {
    return this.documents.upload(req.user, id, dto, file);
  }

  @Permissions('projects:view')
  @Get(':id/documents/:documentId')
  async download(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('documentId', ParseIntPipe) documentId: number,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const document = await this.documents.file(req.user, id, documentId);
    res.set({
      'Content-Type': document.mime,
      'Content-Disposition': `attachment; filename="${asciiName(document.filename)}"; filename*=UTF-8''${encodeURIComponent(document.filename)}`,
      'Content-Length': String(document.size),
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cache-Control': 'private, max-age=600, immutable',
    });
    return new StreamableFile(document.data);
  }

  @Permissions('projects:manage')
  @Delete(':id/documents/:documentId')
  @HttpCode(204)
  remove(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('documentId', ParseIntPipe) documentId: number,
  ): Promise<void> {
    return this.documents.remove(req.user, id, documentId);
  }
}

/** A filename that can travel in an ASCII header without breaking it. */
function asciiName(name: string): string {
  const cleaned = name.replace(/["\\\r\n]/g, '_');
  return cleaned.replace(/[^\x20-\x7e]/g, '_') || 'file';
}
