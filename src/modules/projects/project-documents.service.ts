import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash } from 'node:crypto';
import { In, Repository } from 'typeorm';
import {
  DOCUMENT_CATEGORIES,
  DocumentCategory,
  ProjectDocumentEntity,
} from '../../core/entities/project-document.entity';
import { ProjectEntity } from '../../core/entities/project.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { detectFile, safeFilename } from '../../common/upload-file';
import { AuditService } from '../audit/audit.service';
import { ScopeViewer } from '../auth/user-scope.service';
import { UploadDocumentDto } from './dto/document.dto';

/** A project binder holds real documents, so it allows more than a chat does. */
export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;

export interface ProjectDocumentView {
  id: number;
  title: string;
  category: DocumentCategory;
  notes: string | null;
  filename: string;
  mime: string;
  kind: 'image' | 'document';
  size: number;
  sha256: string;
  uploadedByName: string | null;
  createdAt: string;
}

export interface ProjectDocumentsView {
  items: ProjectDocumentView[];
  summary: { total: number; bytes: number; byCategory: Record<string, number> };
}

export interface UploadedDocumentFile {
  originalname: string;
  size: number;
  buffer: Buffer;
}

/**
 * The project's document binder.
 *
 * A document is stored as bytes with the metadata that describes it and a
 * SHA-256 of the content, in the department schema, so the row and the file are
 * written and removed together. Reading needs project access; uploading and
 * removing need `projects:manage`, because this is the official record of the
 * engagement rather than a conversation.
 */
@Injectable()
export class ProjectDocumentsService {
  constructor(
    @InjectTenantRepository(ProjectDocumentEntity)
    private readonly documents: Repository<ProjectDocumentEntity>,
    @InjectTenantRepository(ProjectEntity) private readonly projects: Repository<ProjectEntity>,
    @InjectRepository(ProjectEntity) private readonly projectRecords: Repository<ProjectEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly audit: AuditService,
  ) {}

  async list(viewer: ScopeViewer, projectId: number): Promise<ProjectDocumentsView> {
    const project = await this.requireProject(viewer, projectId);
    const rows = await this.documents.find({
      where: { projectId: project.id },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    const userIds = [...new Set(rows.map((row) => row.uploadedByUserId).filter((id): id is number => id != null))];
    const users = userIds.length
      ? await this.users.find({ where: { id: In(userIds) } })
      : [];
    const names = new Map(users.map((user) => [user.id, user.displayName || user.username]));
    const byCategory: Record<string, number> = {};
    for (const row of rows) byCategory[row.category] = (byCategory[row.category] ?? 0) + 1;
    return {
      items: rows.map((row) => ({
        id: row.id,
        title: row.title,
        category: row.category,
        notes: row.notes,
        filename: row.filename,
        mime: row.mime,
        kind: row.kind,
        size: row.size,
        sha256: row.sha256,
        uploadedByName: (row.uploadedByUserId != null && names.get(row.uploadedByUserId)) || null,
        createdAt: row.createdAt.toISOString(),
      })),
      summary: {
        total: rows.length,
        bytes: rows.reduce((sum, row) => sum + row.size, 0),
        byCategory,
      },
    };
  }

  async upload(
    viewer: ScopeViewer,
    projectId: number,
    dto: UploadDocumentDto,
    file: UploadedDocumentFile | undefined,
  ): Promise<ProjectDocumentView> {
    const project = await this.requireProject(viewer, projectId);
    this.assertWritable(project);
    if (!file || !file.buffer?.length) {
      throw new BadRequestException('A document needs a file');
    }
    if (file.size > MAX_DOCUMENT_BYTES) {
      throw new BadRequestException('A document cannot be larger than 20 MB');
    }
    const detected = detectFile(file.buffer, file.originalname);
    if (!detected) {
      throw new BadRequestException(
        'That file type is not allowed (images, PDF, DOCX/XLSX/PPTX, TXT/CSV/MD only)',
      );
    }
    if (dto.category !== undefined && !(DOCUMENT_CATEGORIES as readonly string[]).includes(dto.category)) {
      throw new BadRequestException(`Category must be one of: ${DOCUMENT_CATEGORIES.join(', ')}`);
    }

    const filename = safeFilename(file.originalname);
    const title = (dto.title ?? '').trim() || filename;
    const saved = await this.documents.save(this.documents.create({
      workspaceId: project.workspaceId,
      projectId: project.id,
      title: title.slice(0, 200),
      category: dto.category ?? 'other',
      notes: (dto.notes ?? '').trim() || null,
      filename,
      mime: detected.mime,
      kind: detected.kind,
      size: file.size,
      sha256: createHash('sha256').update(file.buffer).digest('hex'),
      data: file.buffer,
      uploadedByUserId: viewer.id ?? null,
    }));

    await this.audit.record({
      workspaceId: project.workspaceId,
      actorUserId: viewer.id,
      action: 'project.document.upload',
      targetType: 'project',
      targetId: project.id,
      metadata: { documentId: saved.id, filename, bytes: saved.size, sha256: saved.sha256 },
    });

    return {
      id: saved.id,
      title: saved.title,
      category: saved.category,
      notes: saved.notes,
      filename: saved.filename,
      mime: saved.mime,
      kind: saved.kind,
      size: saved.size,
      sha256: saved.sha256,
      uploadedByName: await this.displayName(viewer),
      createdAt: saved.createdAt.toISOString(),
    };
  }

  async file(
    viewer: ScopeViewer,
    projectId: number,
    documentId: number,
  ): Promise<ProjectDocumentEntity> {
    const project = await this.requireProject(viewer, projectId);
    const row = await this.documents.findOne({ where: { id: documentId, projectId: project.id } });
    if (!row) throw new NotFoundException(`Document ${documentId} not found`);
    return row;
  }

  async remove(viewer: ScopeViewer, projectId: number, documentId: number): Promise<void> {
    const project = await this.requireProject(viewer, projectId);
    this.assertWritable(project);
    const row = await this.documents.findOne({ where: { id: documentId, projectId: project.id } });
    if (!row) throw new NotFoundException(`Document ${documentId} not found`);
    await this.documents.delete({ id: row.id });
    await this.audit.record({
      workspaceId: project.workspaceId,
      actorUserId: viewer.id,
      action: 'project.document.delete',
      targetType: 'project',
      targetId: project.id,
      metadata: { documentId: row.id, filename: row.filename },
    });
  }

  private async requireProject(viewer: ScopeViewer, projectId: number): Promise<ProjectEntity> {
    // The project row is control-plane data while documents follow the
    // department schema, so the control table is the fallback, not a 404.
    const project = await this.projects.findOne({ where: { id: projectId } })
      ?? await this.projectRecords.findOne({ where: { id: projectId } });
    if (!project) throw new NotFoundException(`Project ${projectId} not found`);
    if (viewer.role !== 'admin' && (viewer.workspaceId == null || viewer.workspaceId !== project.workspaceId)) {
      throw new ForbiddenException('This project belongs to another department');
    }
    return project;
  }

  private assertWritable(project: ProjectEntity): void {
    if (project.status === 'archived') {
      throw new BadRequestException('An archived project keeps its documents readable but refuses changes');
    }
  }

  private async displayName(viewer: ScopeViewer): Promise<string | null> {
    if (viewer.id == null) return null;
    const user = await this.users.findOne({ where: { id: viewer.id } });
    return user ? (user.displayName || user.username) : `#${viewer.id}`;
  }
}
