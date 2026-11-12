import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { PersonEntity, PERSON_CONTACT_PREFERENCES, PERSON_OWNER_TYPES } from '../../core/entities/person.entity';
import { ProjectOwnerEntity } from '../../core/entities/project-owner.entity';
import { ProjectMemberEntity, PROJECT_MEMBER_ROLES, ProjectMemberRole } from '../../core/entities/project-member.entity';
import { ProjectEntity } from '../../core/entities/project.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { MembershipsService } from '../auth/memberships.service';
import { ScopeViewer } from '../auth/user-scope.service';
import { AuditService } from '../audit/audit.service';
import { CreatePersonDto, UpdatePersonDto } from './dto/people.dto';

export interface PersonView {
  id: number;
  fullName: string;
  personalPhone: string | null;
  workPhone: string | null;
  email: string | null;
  jobTitle: string | null;
  department: string | null;
  ownerType: string;
  responsibility: string | null;
  contactPreference: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectOwnerView {
  id: number;
  projectId: number;
  personId: number;
  isPrimary: boolean;
  receivesFindingAlerts: boolean;
  person: PersonView | null;
}

export interface ProjectMemberView {
  id: number;
  projectId: number;
  userId: number;
  role: ProjectMemberRole;
  username: string | null;
  displayName: string | null;
  isActive: boolean | null;
  createdAt: Date;
}

/**
 * Owners and team for one project.
 *
 * People are department contacts, users are platform accounts; the two are never
 * mixed. A project role narrows what a membership already allows.
 */
@Injectable()
export class ProjectPeopleService {
  constructor(
    @InjectTenantRepository(PersonEntity) private readonly people: Repository<PersonEntity>,
    @InjectTenantRepository(ProjectOwnerEntity) private readonly owners: Repository<ProjectOwnerEntity>,
    @InjectTenantRepository(ProjectMemberEntity) private readonly members: Repository<ProjectMemberEntity>,
    @InjectTenantRepository(ProjectEntity) private readonly projects: Repository<ProjectEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    private readonly memberships: MembershipsService,
    private readonly audit: AuditService,
  ) {}

  // ------------------------------- people -------------------------------

  async listPeople(viewer: ScopeViewer, search?: string): Promise<PersonView[]> {
    const rows = await this.people.find({
      where: viewer.workspaceId ? { workspaceId: viewer.workspaceId } : {},
      order: { fullName: 'ASC' },
    });
    const query = (search || '').trim().toLowerCase();
    const filtered = query
      ? rows.filter((row) => [row.fullName, row.email, row.jobTitle, row.department]
        .filter(Boolean).join(' ').toLowerCase().includes(query))
      : rows;
    return filtered.map((row) => this.personView(row));
  }

  async getPerson(viewer: ScopeViewer, id: number): Promise<PersonView> {
    const row = await this.people.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Person ${id} not found`);
    this.assertSameWorkspace(viewer, row.workspaceId);
    return this.personView(row);
  }

  async createPerson(viewer: ScopeViewer, dto: CreatePersonDto): Promise<PersonView> {
    const workspaceId = viewer.workspaceId;
    if (workspaceId == null) throw new BadRequestException('Select a workspace before adding a person');
    const fullName = (dto.fullName || '').trim();
    if (!fullName) throw new BadRequestException('Full name is required');
    this.assertOwnerType(dto.ownerType);
    this.assertContactPreference(dto.contactPreference);
    const saved = await this.people.save(this.people.create({
      workspaceId,
      fullName,
      personalPhone: dto.personalPhone?.trim() || null,
      workPhone: dto.workPhone?.trim() || null,
      email: dto.email?.trim() || null,
      jobTitle: dto.jobTitle?.trim() || null,
      department: dto.department?.trim() || null,
      ownerType: dto.ownerType ?? 'business',
      responsibility: dto.responsibility?.trim() || null,
      contactPreference: dto.contactPreference ?? 'email',
      isActive: dto.isActive ?? true,
    }));
    await this.record('person.create', workspaceId, viewer, saved.id, { fullName });
    return this.personView(saved);
  }

  async updatePerson(viewer: ScopeViewer, id: number, dto: UpdatePersonDto): Promise<PersonView> {
    const row = await this.people.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Person ${id} not found`);
    this.assertSameWorkspace(viewer, row.workspaceId);
    if (dto.fullName !== undefined) {
      const fullName = dto.fullName.trim();
      if (!fullName) throw new BadRequestException('Full name is required');
      row.fullName = fullName;
    }
    this.assertOwnerType(dto.ownerType);
    this.assertContactPreference(dto.contactPreference);
    if (dto.personalPhone !== undefined) row.personalPhone = dto.personalPhone?.trim() || null;
    if (dto.workPhone !== undefined) row.workPhone = dto.workPhone?.trim() || null;
    if (dto.email !== undefined) row.email = dto.email?.trim() || null;
    if (dto.jobTitle !== undefined) row.jobTitle = dto.jobTitle?.trim() || null;
    if (dto.department !== undefined) row.department = dto.department?.trim() || null;
    if (dto.ownerType !== undefined) row.ownerType = dto.ownerType;
    if (dto.responsibility !== undefined) row.responsibility = dto.responsibility?.trim() || null;
    if (dto.contactPreference !== undefined) row.contactPreference = dto.contactPreference;
    if (dto.isActive !== undefined) row.isActive = dto.isActive;
    const saved = await this.people.save(row);
    await this.record('person.update', row.workspaceId, viewer, saved.id, {});
    return this.personView(saved);
  }

  // ------------------------------- owners -------------------------------

  async listOwners(viewer: ScopeViewer, projectId: number): Promise<ProjectOwnerView[]> {
    await this.requireProject(viewer, projectId);
    const rows = await this.owners.find({ where: { projectId }, order: { isPrimary: 'DESC', id: 'ASC' } });
    if (!rows.length) return [];
    const people = await this.people.find({ where: { id: In(rows.map((row) => row.personId)) } });
    const byId = new Map(people.map((person) => [person.id, person]));
    return rows.map((row) => ({
      id: row.id,
      projectId: row.projectId,
      personId: row.personId,
      isPrimary: row.isPrimary,
      receivesFindingAlerts: row.receivesFindingAlerts !== false,
      person: byId.get(row.personId) ? this.personView(byId.get(row.personId) as PersonEntity) : null,
    }));
  }

  async addOwner(
    viewer: ScopeViewer,
    projectId: number,
    input: { personId: number; isPrimary?: boolean },
  ): Promise<ProjectOwnerView> {
    await this.requireProject(viewer, projectId);
    const person = await this.people.findOne({ where: { id: Number(input.personId) } });
    if (!person) throw new NotFoundException('Person not found');
    this.assertSameWorkspace(viewer, person.workspaceId);
    const existing = await this.owners.findOne({ where: { projectId, personId: person.id } });
    if (existing) throw new ConflictException('This person already owns the project');

    let primary = Boolean(input.isPrimary);
    if (primary) {
      await this.owners.update({ projectId, isPrimary: true }, { isPrimary: false });
    } else {
      const anyPrimary = await this.owners.findOne({ where: { projectId, isPrimary: true } });
      // The first owner added to a project becomes its primary contact.
      primary = !anyPrimary;
    }
    const saved = await this.owners.save(this.owners.create({
      projectId,
      personId: person.id,
      isPrimary: primary,
      receivesFindingAlerts: true,
    }));
    await this.record('project.owner.add', person.workspaceId, viewer, projectId, { personId: person.id });
    return {
      id: saved.id,
      projectId,
      personId: person.id,
      isPrimary: saved.isPrimary,
      receivesFindingAlerts: saved.receivesFindingAlerts !== false,
      person: this.personView(person),
    };
  }

  async updateOwner(
    viewer: ScopeViewer,
    projectId: number,
    ownerId: number,
    input: { isPrimary?: boolean; receivesFindingAlerts?: boolean },
  ): Promise<ProjectOwnerView> {
    await this.requireProject(viewer, projectId);
    const row = await this.owners.findOne({ where: { id: ownerId, projectId } });
    if (!row) throw new NotFoundException('Project owner not found');
    if (input.isPrimary === undefined && input.receivesFindingAlerts === undefined) {
      throw new BadRequestException('Nothing to update on this owner');
    }
    if (input.isPrimary === true) {
      await this.owners.update({ projectId, isPrimary: true }, { isPrimary: false });
      row.isPrimary = true;
    } else if (input.isPrimary === false) {
      // The project keeps at least one primary owner.
      if (row.isPrimary) {
        const other = await this.owners.findOne({ where: { projectId, isPrimary: true } });
        if (!other || other.id === row.id) {
          throw new BadRequestException('A project needs at least one primary owner');
        }
      }
      row.isPrimary = false;
    }
    if (input.receivesFindingAlerts !== undefined) {
      row.receivesFindingAlerts = Boolean(input.receivesFindingAlerts);
    }
    const saved = await this.owners.save(row);
    await this.record('project.owner.update', this.viewerWorkspace(viewer), viewer, projectId, { ownerId });
    const person = await this.people.findOne({ where: { id: saved.personId } });
    return {
      id: saved.id,
      projectId,
      personId: saved.personId,
      isPrimary: saved.isPrimary,
      receivesFindingAlerts: saved.receivesFindingAlerts !== false,
      person: person ? this.personView(person) : null,
    };
  }

  async removeOwner(viewer: ScopeViewer, projectId: number, ownerId: number): Promise<void> {
    await this.requireProject(viewer, projectId);
    const row = await this.owners.findOne({ where: { id: ownerId, projectId } });
    if (!row) throw new NotFoundException('Project owner not found');
    if (row.isPrimary) {
      const count = await this.owners.count({ where: { projectId } });
      if (count > 1) throw new BadRequestException('Make another owner primary before removing this one');
    }
    await this.owners.delete({ id: row.id });
    await this.record('project.owner.remove', this.viewerWorkspace(viewer), viewer, projectId, { ownerId });
  }

  // ------------------------------- members -------------------------------

  async listMembers(viewer: ScopeViewer, projectId: number): Promise<ProjectMemberView[]> {
    await this.requireProject(viewer, projectId);
    const rows = await this.members.find({ where: { projectId }, order: { id: 'ASC' } });
    if (!rows.length) return [];
    const users = await this.users.find({ where: { id: In(rows.map((row) => row.userId)) } });
    const byId = new Map(users.map((user) => [user.id, user]));
    return rows.map((row) => {
      const user = byId.get(row.userId);
      return {
        id: row.id,
        projectId,
        userId: row.userId,
        role: row.role,
        username: user?.username ?? null,
        displayName: user?.displayName ?? null,
        isActive: user ? user.isActive : null,
        createdAt: row.createdAt,
      };
    });
  }

  async addMember(
    viewer: ScopeViewer,
    projectId: number,
    input: { userId: number; role?: string },
  ): Promise<ProjectMemberView> {
    await this.requireProject(viewer, projectId);
    const userId = Number(input.userId);
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user || !user.isActive) throw new NotFoundException('User not found or inactive');
    if (viewer.workspaceId != null) {
      const rows = await this.memberships.forUser(userId);
      if (!rows.some((row) => row.workspaceId === viewer.workspaceId)) {
        throw new BadRequestException('This account is not a member of the department');
      }
    }
    const role = (input.role ?? 'viewer') as ProjectMemberRole;
    if (!PROJECT_MEMBER_ROLES.includes(role)) {
      throw new BadRequestException(`Role must be one of: ${PROJECT_MEMBER_ROLES.join(', ')}`);
    }
    const existing = await this.members.findOne({ where: { projectId, userId } });
    if (existing) throw new ConflictException('This account is already on the project');
    const saved = await this.members.save(this.members.create({ projectId, userId, role }));
    await this.record('project.member.add', this.viewerWorkspace(viewer), viewer, projectId, { userId, role });
    return {
      id: saved.id,
      projectId,
      userId,
      role,
      username: user.username,
      displayName: user.displayName,
      isActive: user.isActive,
      createdAt: saved.createdAt,
    };
  }

  async removeMember(viewer: ScopeViewer, projectId: number, memberId: number): Promise<void> {
    await this.requireProject(viewer, projectId);
    const row = await this.members.findOne({ where: { id: memberId, projectId } });
    if (!row) throw new NotFoundException('Project member not found');
    await this.members.delete({ id: row.id });
    await this.record('project.member.remove', this.viewerWorkspace(viewer), viewer, projectId, { memberId });
  }

  // ------------------------------- helpers -------------------------------

  private async requireProject(viewer: ScopeViewer, projectId: number): Promise<ProjectEntity> {
    const project = await this.projects.findOne({ where: { id: projectId } });
    if (!project) throw new NotFoundException(`Project ${projectId} not found`);
    this.assertSameWorkspace(viewer, project.workspaceId);
    return project;
  }

  private assertSameWorkspace(viewer: ScopeViewer, workspaceId: number): void {
    if (viewer.role === 'admin') return;
    if (viewer.workspaceId == null || viewer.workspaceId !== workspaceId) {
      throw new ForbiddenException('This record belongs to another department');
    }
  }

  private viewerWorkspace(viewer: ScopeViewer): number | null {
    return viewer.workspaceId ?? null;
  }

  private personView(row: PersonEntity): PersonView {
    return {
      id: row.id,
      fullName: row.fullName,
      personalPhone: row.personalPhone,
      workPhone: row.workPhone,
      email: row.email,
      jobTitle: row.jobTitle,
      department: row.department,
      ownerType: row.ownerType,
      responsibility: row.responsibility,
      contactPreference: row.contactPreference,
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private assertOwnerType(value?: string): void {
    if (value !== undefined && !PERSON_OWNER_TYPES.includes(value as never)) {
      throw new BadRequestException(`Owner type must be one of: ${PERSON_OWNER_TYPES.join(', ')}`);
    }
  }

  private assertContactPreference(value?: string): void {
    if (value !== undefined && !PERSON_CONTACT_PREFERENCES.includes(value as never)) {
      throw new BadRequestException(`Contact preference must be one of: ${PERSON_CONTACT_PREFERENCES.join(', ')}`);
    }
  }

  private async record(
    action: string,
    workspaceId: number | null,
    viewer: ScopeViewer,
    targetId: number,
    metadata: Record<string, unknown>,
  ): Promise<void> {
    await this.audit.record({
      workspaceId,
      actorUserId: viewer.id,
      action,
      targetType: 'project',
      targetId,
      metadata,
    });
  }
}
