import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Res,
  StreamableFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { Permissions } from '../auth/decorators';
import { ScopeViewer } from '../auth/user-scope.service';
import { AGENDA_FILE_MAX_BYTES } from './agenda-file';
import { CreateAgendaItemDto, UpdateAgendaItemDto } from './dto/agenda.dto';
import { AgendaMessageDto } from './dto/agenda-message.dto';
import { AgendaItemView, AgendaView, ProjectAgendaService } from './project-agenda.service';
import {
  AgendaThreadView,
  AgendaUpload,
  ProjectAgendaThreadService,
} from './project-agenda-thread.service';

type ViewerRequest = { user: ScopeViewer };

/** A filename that can travel in an ASCII header without breaking it. */
function asciiName(name: string): string {
  const cleaned = name.replace(/["\\\r\n]/g, '_');
  const ascii = cleaned.replace(/[^\x20-\x7e]/g, '_');
  return ascii || 'file';
}

/** Agenda items are project work, so both decorators read the project permissions. */
@Controller('projects')
export class ProjectAgendaController {
  constructor(private readonly agenda: ProjectAgendaService) {}

  @Permissions('projects:view')
  @Get(':id/agenda')
  list(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<AgendaView> {
    return this.agenda.list(req.user, id);
  }

  @Permissions('projects:manage')
  @Post(':id/agenda')
  create(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateAgendaItemDto,
  ): Promise<AgendaItemView> {
    return this.agenda.create(req.user, id, dto);
  }
}

/** Item-scoped routes; the project is resolved from the row. */
@Controller('agenda')
export class AgendaController {
  constructor(
    private readonly agenda: ProjectAgendaService,
    private readonly thread: ProjectAgendaThreadService,
  ) {}

  /**
   * The conversation and the history of one item.
   *
   * Reading needs only `projects:view`, and posting uses the same permission:
   * an item is shared work, so everyone who can see it can talk about it. Only
   * editing or deleting the item itself needs `projects:manage`.
   */
  @Permissions('projects:view')
  @Get(':id/thread')
  async threadOf(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AgendaThreadView> {
    return this.thread.thread(req.user, id);
  }

  @Permissions('projects:view')
  @Post(':id/messages')
  @UseInterceptors(FilesInterceptor('files', 3, {
    limits: { fileSize: AGENDA_FILE_MAX_BYTES, files: 3 },
  }))
  send(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AgendaMessageDto,
    @UploadedFiles() files: AgendaUpload[],
  ) {
    return this.thread.post(req.user, id, dto, files ?? []);
  }

  @Permissions('projects:view')
  @Get(':id/messages/:messageId/files/:fileId')
  async download(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('messageId', ParseIntPipe) messageId: number,
    @Param('fileId', ParseIntPipe) fileId: number,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const file = await this.thread.file(req.user, id, messageId, fileId);
    // Images render in the thread; everything else is a download. `nosniff` and
    // the sandbox CSP stop a stored file from ever being treated as a document.
    res.set({
      'Content-Type': file.mime,
      'Content-Disposition': `${file.kind === 'image' ? 'inline' : 'attachment'}; filename="${asciiName(file.filename)}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
      'Content-Length': String(file.size),
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cache-Control': 'private, max-age=600, immutable',
    });
    return new StreamableFile(file.data);
  }

  @Permissions('projects:view')
  @Delete(':id/messages/:messageId')
  @HttpCode(204)
  removeMessage(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Param('messageId', ParseIntPipe) messageId: number,
  ): Promise<void> {
    return this.thread.removeMessage(req.user, id, messageId);
  }

  @Permissions('projects:manage')
  @Patch(':id')
  update(
    @Req() req: ViewerRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAgendaItemDto,
  ): Promise<AgendaItemView> {
    return this.agenda.update(req.user, id, dto);
  }

  @Permissions('projects:manage')
  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: ViewerRequest, @Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.agenda.remove(req.user, id);
  }
}
