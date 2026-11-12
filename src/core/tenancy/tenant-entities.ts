import { AssetActivityEntity } from '../entities/asset-activity.entity';
import { AssetEntity } from '../entities/asset.entity';
import { AssetTechEntity } from '../entities/asset-tech.entity';
import { AssetVulnEntity } from '../entities/asset-vuln.entity';
import { AssetDetectionRunEntity, AssetTechObservationEntity } from '../entities/asset-detection.entity';
import { ProjectAssetEntity } from '../entities/project-asset.entity';
import { ContainerEntity } from '../entities/container.entity';
import { CpeEntity } from '../entities/cpe.entity';
import { CveEntity } from '../entities/cve.entity';
import { DiagramViewEntity } from '../entities/diagram-view.entity';
import { DiagramEntity } from '../entities/diagram.entity';
import { ProjectEntity } from '../entities/project.entity';
import { ProjectFolderEntity } from '../entities/project-folder.entity';
import { ProjectDocumentEntity } from '../entities/project-document.entity';
import { ProjectAlertEntity } from '../entities/project-alert.entity';
import { PersonEntity } from '../entities/person.entity';
import { ProjectAgendaItemEntity } from '../entities/project-agenda-item.entity';
import {
  ProjectAgendaItemAssetEntity,
  ProjectAgendaItemAssigneeEntity,
} from '../entities/project-agenda-item.entity';
import {
  ProjectAgendaEventEntity,
  ProjectAgendaMessageEntity,
  ProjectAgendaMessageFileEntity,
} from '../entities/project-agenda-message.entity';
import {
  ProjectAssessmentAssetEntity,
  ProjectAssessmentAssessorEntity,
  ProjectAssessmentEntity,
} from '../entities/project-assessment.entity';
import { ProjectOwnerEntity } from '../entities/project-owner.entity';
import { ProjectMemberEntity } from '../entities/project-member.entity';
import { ReferenceEntity } from '../entities/reference.entity';
import { ReportExportEntity } from '../entities/report-export.entity';
import { ServiceEntity } from '../entities/service.entity';
import { TaskEntity } from '../entities/task.entity';
import { TopoEdgeEntity } from '../entities/topo-edge.entity';
import { TopologyCanvasItemEntity } from '../entities/topology-canvas-item.entity';
import { TopologyCanvasGroupEntity } from '../../modules/topology/topology-canvas-group.entity';
import { TopologyCanvasSettingsEntity } from '../../modules/topology/topology-canvas-settings.entity';
import { DeliveryOutboxEntity } from '../../modules/delivery/delivery-outbox.entity';
import { EmailSubscriptionEntity } from '../../modules/delivery/email-subscription.entity';
import { TelegramSubscriptionEntity } from '../../modules/delivery/telegram-subscription.entity';
import { WebhookSubscriptionEntity } from '../../modules/delivery/webhook-subscription.entity';

/**
 * Entities mounted on a department DataSource.
 *
 * Tenant tables are read from the department schema (`ws_<id>`) because the
 * DataSource sets `schema`. The corpus entities are pinned to `public`, so a
 * finding can still join its advisory across schemas inside the same database.
 */
export const TENANT_ENTITIES = [
  ProjectEntity,
  ProjectFolderEntity,
  ProjectDocumentEntity,
  ProjectAlertEntity,
  PersonEntity,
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
  ProjectOwnerEntity,
  ProjectMemberEntity,
  AssetEntity,
  ProjectAssetEntity,
  AssetTechEntity,
  AssetDetectionRunEntity,
  AssetTechObservationEntity,
  AssetVulnEntity,
  AssetActivityEntity,
  ContainerEntity,
  ServiceEntity,
  TaskEntity,
  TopoEdgeEntity,
  DiagramEntity,
  DiagramViewEntity,
  TopologyCanvasItemEntity,
  TopologyCanvasGroupEntity,
  TopologyCanvasSettingsEntity,
  CveEntity,
  CpeEntity,
  ReferenceEntity,
  // Control-plane delivery tables are pinned to `public` too, because the durable
  // outbox is written inside a department transaction (asset.created, ...). Without
  // them here the tenant DataSource has no metadata for the repository and the
  // request fails with EntityMetadataNotFoundError.
  WebhookSubscriptionEntity,
  EmailSubscriptionEntity,
  TelegramSubscriptionEntity,
  DeliveryOutboxEntity,
];
