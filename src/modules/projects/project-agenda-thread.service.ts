import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  ProjectAgendaEventEntity,
  ProjectAgendaMessageEntity,
  ProjectAgendaMessageFileEntity,
} from '../../core/entities/project-agenda-message.entity';
import { ProjectEntity } from '../../core/entities/project.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { AuditService } from '../audit/audit.service';
import { ScopeViewer } from '../auth/user-scope.service';
import { AgendaMessageDto } from './dto/agenda-message.dto';
import {
  AGENDA_FILE_MAX_COUNT,
  AGENDA_FILE_MAX_TOTAL_BYTES,
  detectAgendaFile,
  fileRejection,
  safeFilename,
} from './agenda-file';
import { AgendaItemView, ProjectAgendaService } from './project-agenda.service';

/** A message thread that never grows a second page in one request. */
const MAX_THREAD_MESSAGES = 200;
const MAX_EVENTS = 200;

export interface AgendaFileView {
  id: number;
  filename: string;
  mime: string;
  kind: 'image' | 'document';
  size: number;
}

export interface AgendaMessageView {
  id: number;
  authorUserId: number | null;
  authorName: string;
  body: string | null;
  createdAt: Date;
  files: AgendaFileView[];
  /** The author, or a platform administrator, may remove it. */
  canDelete: boolean;
}

export interface AgendaEventView {
  id: number;
  kind: string;
  actorName: string;
  changes: Record<string, unknown> | null;
  createdAt: Date;
}

export interface AgendaThreadView {
  item: AgendaItemView;
  messages: AgendaMessageView[];
  events: AgendaEventView[];
  /** True when older rows exist but are not part of this payload. */
  truncated: { messages: boolean; events: boolean };
  /** The payload bounds, so the client can say what it is not showing. */
  limits: { messages: number; events: number; files: number };
  /** False on an archived project: the thread stays readable, not writable. */
  canPost: boolean;
}

/** A department permission set travels on the viewer next to the role. */
type ViewerWithPermissions = ScopeViewer & { permissions?: string[] | null };

function canManageProject(viewer: ScopeViewer): boolean {
  if (viewer.role === 'admin') return true;
  const permissions = (viewer as ViewerWithPermissions).permissions;
  return Array.isArray(permissions) && permissions.includes('projects:manage');
}

/** An uploaded file as the platform actually receives it. */
export interface AgendaUpload {
  originalname: string;
  size: number;
  buffer: Buffer;
}

/**
 * The conversation and the history of one agenda item.
 *
 * Any account that can see the project can post: an item is shared work, and a
 * comment stream that only managers can write is not a conversation. The author
 * of a message (or a platform administrator) can remove it. Attachments are
 * stored in the same row set as the message so a message and its files are
 * written, and removed, together.
 */
@Injectable()
export class ProjectAgendaThreadService {
  constructor(
    @InjectTenantRepository(ProjectAgendaMessageEntity)
    private readonly messages: Repository<ProjectAgendaMessageEntity>,
    @InjectRepository(ProjectAgendaMessageEntity)
    private readonly messageRecords: Repository<ProjectAgendaMessageEntity>,
    @InjectTenantRepository(ProjectAgendaMessageFileEntity)
    private readonly files: Repository<ProjectAgendaMessageFileEntity>,
    @InjectRepository(ProjectAgendaMessageFileEntity)
    private readonly fileRecords: Repository<ProjectAgendaMessageFileEntity>,
    @InjectTenantRepository(ProjectAgendaEventEntity)
    private readonly events: Repository<ProjectAgendaEventEntity>,
    @InjectRepository(ProjectAgendaEventEntity)
    private readonly eventRecords: Repository<ProjectAgendaEventEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly agenda: ProjectAgendaService,
    private readonly audit: AuditService,
  ) {}

  /**
   * The tables this request should read and write: the department schema when
   * the item was found there, and the control tables otherwise, which is the
   * state while a department schema is still empty. One plane per request means
   * a message is never written to one schema and looked for in another.
   */
  private plane(scoped: boolean): {
    messages: Repository<ProjectAgendaMessageEntity>;
    files: Repository<ProjectAgendaMessageFileEntity>;
    events: Repository<ProjectAgendaEventEntity>;
  } {
    return scoped
      ? { messages: this.messages, files: this.files, events: this.events }
      : { messages: this.messageRecords, files: this.fileRecords, events: this.eventRecords };
  }

  async thread(viewer: ScopeViewer, itemId: number): Promise<AgendaThreadView> {
    const { item, project, scoped } = await this.agenda.context(viewer, itemId);
    const { messages: messagesRepo, files: filesRepo, events: eventsRepo } = this.plane(scoped);
    const [messages, events] = await Promise.all([
      messagesRepo.find({
        where: { itemId: item.id },
        order: { createdAt: 'DESC', id: 'DESC' },
        take: MAX_THREAD_MESSAGES + 1,
      }),
      eventsRepo.find({
        where: { itemId: item.id },
        order: { createdAt: 'DESC', id: 'DESC' },
        take: MAX_EVENTS + 1,
      }),
    ]);
    const threadTruncated = messages.length > MAX_THREAD_MESSAGES;
    const eventsTruncated = events.length > MAX_EVENTS;
    const page = threadTruncated ? messages.slice(0, MAX_THREAD_MESSAGES) : messages;
    const feed = eventsTruncated ? events.slice(0, MAX_EVENTS) : events;

    const files = page.length
      ? await filesRepo.find({ where: { messageId: In(page.map((message) => message.id)) } })
      : [];
    const filesByMessage = new Map<number, ProjectAgendaMessageFileEntity[]>();
    for (const file of files) {
      const list = filesByMessage.get(file.messageId);
      if (list) list.push(file);
      else filesByMessage.set(file.messageId, [file]);
    }

    const actorIds = new Set<number>();
    for (const message of page) if (message.authorUserId != null) actorIds.add(message.authorUserId);
    for (const event of feed) if (event.actorUserId != null) actorIds.add(event.actorUserId);
    // Items created before this feature existed have no stored event; their own
    // row still says who created them and when, so the history starts there
    // instead of showing an empty list for real work.
    if (!feed.some((event) => event.kind === 'created') && item.createdByUserId != null) {
      actorIds.add(item.createdByUserId);
    }
    const actors = actorIds.size
      ? await this.users.find({ where: { id: In([...actorIds]) } })
      : [];
    const names = new Map(actors.map((user) => [user.id, user.displayName || user.username]));

    const history: AgendaEventView[] = feed.map((event) => ({
      id: event.id,
      kind: event.kind,
      actorName: (event.actorUserId != null && names.get(event.actorUserId)) || '—',
      changes: event.changes ?? null,
      createdAt: event.createdAt,
    }));
    if (!feed.some((event) => event.kind === 'created')) {
      history.push({
        id: 0,
        kind: 'created',
        actorName: (item.createdByUserId != null && names.get(item.createdByUserId)) || '—',
        changes: { kind: item.kind },
        createdAt: item.createdAt,
      });
    }

    return {
      item: await this.agenda.render(item),
      // Chat reads oldest first, while the query above takes the newest page.
      messages: page.reverse().map((message) => ({
        id: message.id,
        authorUserId: message.authorUserId ?? null,
        authorName: (message.authorUserId != null && names.get(message.authorUserId)) || '—',
        body: message.body,
        createdAt: message.createdAt,
        files: (filesByMessage.get(message.id) ?? []).map((file) => ({
          id: file.id,
          filename: file.filename,
          mime: file.mime,
          kind: file.kind,
          size: file.size,
        })),
        canDelete: message.authorUserId != null && (
          message.authorUserId === viewer.id || canManageProject(viewer)
        ),
      })),
      events: history,
      truncated: { messages: threadTruncated, events: eventsTruncated },
      limits: AGENDA_THREAD_LIMITS,
      canPost: project.status !== 'archived',
    };
  }

  async post(
    viewer: ScopeViewer,
    itemId: number,
    dto: AgendaMessageDto,
    uploads: AgendaUpload[] = [],
  ): Promise<AgendaMessageView> {
    const { item, project, scoped } = await this.agenda.context(viewer, itemId);
    this.assertWritable(project);
    const { messages: messagesRepo } = this.plane(scoped);
    const body = (dto.body ?? '').trim();
    if (!body && !uploads.length) {
      throw new BadRequestException('A message needs text, an attachment, or both');
    }
    if (uploads.length > AGENDA_FILE_MAX_COUNT) {
      throw new BadRequestException(`A message carries at most ${AGENDA_FILE_MAX_COUNT} files`);
    }
    const total = uploads.reduce((sum, upload) => sum + upload.size, 0);
    if (total > AGENDA_FILE_MAX_TOTAL_BYTES) {
      throw new BadRequestException('The attachments are larger than 12 MB in total');
    }
    // Every file is judged before anything is written, so a rejected attachment
    // cannot leave a half-saved message behind.
    for (const upload of uploads) {
      const rejection = fileRejection(upload.buffer, upload.originalname);
      if (rejection) throw new BadRequestException(rejection);
    }

    const saved = await messagesRepo.manager.transaction(async (manager) => {
      const messages = manager.getRepository(ProjectAgendaMessageEntity);
      const fileRows = manager.getRepository(ProjectAgendaMessageFileEntity);
      const events = manager.getRepository(ProjectAgendaEventEntity);

      const message = await messages.save(messages.create({
        workspaceId: project.workspaceId,
        itemId: item.id,
        authorUserId: viewer.id ?? null,
        body: body || null,
      }));

      const stored: ProjectAgendaMessageFileEntity[] = [];
      for (const upload of uploads) {
        const detected = detectAgendaFile(upload.buffer, upload.originalname);
        // `fileRejection` already proved this, so the assertion documents it.
        if (!detected) throw new BadRequestException('That file type is not allowed');
        stored.push(await fileRows.save(fileRows.create({
          workspaceId: project.workspaceId,
          messageId: message.id,
          filename: safeFilename(upload.originalname),
          mime: detected.mime,
          kind: detected.kind,
          size: upload.size,
          data: upload.buffer,
        })));
      }

      await events.save(events.create({
        workspaceId: project.workspaceId,
        itemId: item.id,
        actorUserId: viewer.id ?? null,
        kind: 'message',
        changes: { chars: body.length, files: stored.map((file) => file.filename) },
      }));
      return { message, stored };
    });

    await this.audit.record({
      workspaceId: project.workspaceId,
      actorUserId: viewer.id,
      action: 'project.agenda.message',
      targetType: 'project',
      targetId: project.id,
      metadata: {
        agendaItemId: item.id,
        messageId: saved.message.id,
        files: saved.stored.length,
      },
    });

    return {
      id: saved.message.id,
      authorUserId: saved.message.authorUserId ?? null,
      authorName: await this.displayName(viewer),
      body: saved.message.body,
      createdAt: saved.message.createdAt,
      files: saved.stored.map((file) => ({
        id: file.id,
        filename: file.filename,
        mime: file.mime,
        kind: file.kind,
        size: file.size,
      })),
      canDelete: true,
    };
  }

  async removeMessage(viewer: ScopeViewer, itemId: number, messageId: number): Promise<void> {
    const { item, project, scoped } = await this.agenda.context(viewer, itemId);
    this.assertWritable(project);
    const { messages: messagesRepo } = this.plane(scoped);
    const message = await messagesRepo.findOne({ where: { id: messageId, itemId: item.id } });
    if (!message) throw new NotFoundException(`Message ${messageId} not found`);
    if (message.authorUserId !== viewer.id && !canManageProject(viewer)) {
      throw new ForbiddenException('Only the author or a project manager can remove a message');
    }
    await messagesRepo.manager.transaction(async (manager) => {
      await manager.getRepository(ProjectAgendaMessageFileEntity).delete({ messageId: message.id });
      await manager.getRepository(ProjectAgendaMessageEntity).delete({ id: message.id });
    });
  }

  /** One attachment, already authorised against the item it belongs to. */
  async file(
    viewer: ScopeViewer,
    itemId: number,
    messageId: number,
    fileId: number,
  ): Promise<ProjectAgendaMessageFileEntity> {
    const { item, scoped } = await this.agenda.context(viewer, itemId);
    const { messages: messagesRepo, files: filesRepo } = this.plane(scoped);
    const message = await messagesRepo.findOne({ where: { id: messageId, itemId: item.id } });
    if (!message) throw new NotFoundException(`Message ${messageId} not found`);
    const file = await filesRepo.findOne({ where: { id: fileId, messageId: message.id } });
    if (!file) throw new NotFoundException(`Attachment ${fileId} not found`);
    return file;
  }

  private assertWritable(project: ProjectEntity): void {
    if (project.status === 'archived') {
      throw new BadRequestException('An archived project keeps its conversation readable, not writable');
    }
  }

  private async displayName(viewer: ScopeViewer): Promise<string> {
    if (viewer.id == null) return '—';
    const user = await this.users.findOne({ where: { id: viewer.id } });
    return user ? (user.displayName || user.username) : `#${viewer.id}`;
  }
}

/** Kept next to the service so a caller cannot invent its own limit. */
export const AGENDA_THREAD_LIMITS = {
  messages: MAX_THREAD_MESSAGES,
  events: MAX_EVENTS,
  files: AGENDA_FILE_MAX_COUNT,
} as const;
