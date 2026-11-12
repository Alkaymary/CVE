import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectDocumentsController } from './project-documents.controller';
import { ProjectDocumentsService } from './project-documents.service';
import { AssetEntity } from '../../core/entities/asset.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { ProjectAgendaItemEntity } from '../../core/entities/project-agenda-item.entity';
import {
  ProjectAgendaItemAssetEntity,
  ProjectAgendaItemAssigneeEntity,
} from '../../core/entities/project-agenda-item.entity';
import {
  ProjectAgendaEventEntity,
  ProjectAgendaMessageEntity,
  ProjectAgendaMessageFileEntity,
} from '../../core/entities/project-agenda-message.entity';
import {
  ProjectAssessmentAssetEntity,
  ProjectAssessmentAssessorEntity,
  ProjectAssessmentEntity,
} from '../../core/entities/project-assessment.entity';
import { ProjectEntity } from '../../core/entities/project.entity';
import { ProjectDocumentEntity } from '../../core/entities/project-document.entity';
import { ReportExportEntity } from '../../core/entities/report-export.entity';
import { ProjectFolderEntity } from '../../core/entities/project-folder.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { PersonEntity } from '../../core/entities/person.entity';
import { ProjectOwnerEntity } from '../../core/entities/project-owner.entity';
import { ProjectMemberEntity } from '../../core/entities/project-member.entity';
import { AuthModule } from '../auth/auth.module';
import { DeliveryModule } from '../delivery/delivery.module';
import { ExposureModule } from '../exposure/exposure.module';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { ProjectPeopleService } from './project-people.service';
import { PeopleController, ProjectPeopleController } from './project-people.controller';
import { ProjectAgendaService } from './project-agenda.service';
import { ProjectAgendaThreadService } from './project-agenda-thread.service';
import { AgendaController, ProjectAgendaController } from './project-agenda.controller';
import { ProjectAssessmentService } from './project-assessment.service';
import {
  AssessmentController,
  ProjectAssessmentController,
} from './project-assessment.controller';
import { ProjectReportService } from './reports/project-report.service';
import { ProjectReportController } from './project-report.controller';
import { AuditModule } from '../audit/audit.module';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';

/** Department-scoped projects (ADR-0014). Assets reference a project by id. */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProjectEntity,
      ProjectFolderEntity,
      ProjectDocumentEntity,
      AssetEntity,
      UserEntity,
      CveEntity,
      PersonEntity,
      ProjectOwnerEntity,
      ProjectMemberEntity,
      ProjectAgendaItemEntity,
      ProjectAgendaItemAssigneeEntity,
      ProjectAgendaItemAssetEntity,
      ProjectAgendaMessageEntity,
      ProjectAgendaMessageFileEntity,
      ProjectAgendaEventEntity,
      ProjectAssessmentEntity,
      ProjectAssessmentAssetEntity,
      ProjectAssessmentAssessorEntity,
      ReportExportEntity,
      AssetTechEntity,
      AssetVulnEntity,
      ServiceEntity,
      ContainerEntity,
      WorkspaceEntity,
    ]),
    AuthModule,
    DeliveryModule,
    ExposureModule,
    AuditModule,
  ],
  controllers: [
    ProjectsController,
    PeopleController,
    ProjectPeopleController,
    ProjectAgendaController,
    AgendaController,
    ProjectAssessmentController,
    AssessmentController,
    ProjectReportController,
    ProjectDocumentsController,
  ],
  providers: [
    ProjectsService,
    ProjectPeopleService,
    ProjectAgendaService,
    ProjectAgendaThreadService,
    ProjectAssessmentService,
    ProjectReportService,
    ProjectDocumentsService,
  ],
  exports: [ProjectsService],
})
export class ProjectsModule {}
