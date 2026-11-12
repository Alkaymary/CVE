import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { EntityManager, Repository } from 'typeorm';
import { DetectedTech } from '../../core/contracts/tech.contracts';
import { AssetEntity, AssetStatus } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity, VulnStatus } from '../../core/entities/asset-vuln.entity';
import { AssetDetectionRunEntity, AssetTechObservationEntity } from '../../core/entities/asset-detection.entity';
import { ProjectAssetEntity } from '../../core/entities/project-asset.entity';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';

/**
 * Layer 2 data access. No detection, no matching — those belong to Layer 3.
 *
 * Note this repository no longer touches `CpeEntity`: resolving a version range
 * against the corpus is matching knowledge and lives in Layer 3's
 * `TechMatchingRepository`. Layer 2 asks for the answer through the `TechMatcher`
 * contract instead of querying the corpus itself.
 */
@Injectable()
export class AssetsRepository {
  constructor(
    @InjectTenantRepository(AssetEntity) private readonly assetRepo: Repository<AssetEntity>,
    @InjectTenantRepository(AssetTechEntity) private readonly techRepo: Repository<AssetTechEntity>,
    @InjectTenantRepository(AssetVulnEntity) private readonly assetVulnRepo: Repository<AssetVulnEntity>,
    @InjectTenantRepository(AssetDetectionRunEntity) private readonly runRepo: Repository<AssetDetectionRunEntity>,
    @InjectTenantRepository(AssetTechObservationEntity) private readonly observationRepo: Repository<AssetTechObservationEntity>,
    @InjectTenantRepository(ProjectAssetEntity) private readonly projectAssetRepo: Repository<ProjectAssetEntity>,
  ) {}

  async createAsset(dto: CreateAssetDto, manager?: EntityManager, workspaceId?: number | null): Promise<AssetEntity> {
    const repo = this.assetRepository(manager);
    const asset = await repo.save(
      repo.create({
        name: dto.name,
        vendor: dto.vendor ?? null,
        product: dto.product ?? null,
        version: dto.version ?? null,
        url: dto.url ?? null,
        ipAddress: dto.ipAddress ?? null,
        serviceId: dto.serviceId ?? null,
        taskId: dto.taskId ?? null,
        parentAssetId: dto.parentAssetId ?? null,
        projectId: dto.projectId ?? null,
        criticality: dto.criticality ?? 'medium',
        status: AssetStatus.ACTIVE,
        workspaceId: workspaceId ?? null,
      }),
    );
    if (dto.projectId != null) {
      await this.replaceProjectLink(asset.id, dto.projectId, manager);
    }
    return asset;
  }

  findAll(): Promise<AssetEntity[]> {
    return this.assetRepo.find({ order: { createdAt: 'DESC' } });
  }

  /** One project's assets, filtered in SQL instead of after loading the department. */
  findByProject(projectId: number): Promise<AssetEntity[]> {
    return this.assetRepo.find({ where: { projectId }, order: { createdAt: 'DESC' } });
  }

  findByStatus(status: AssetStatus): Promise<AssetEntity[]> {
    return this.assetRepo.find({ where: { status }, order: { createdAt: 'DESC' } });
  }

  findById(id: number, manager?: EntityManager): Promise<AssetEntity | null> {
    return this.assetRepository(manager).findOne({ where: { id } });
  }

  async updateAsset(
    id: number,
    dto: UpdateAssetDto,
    manager?: EntityManager,
  ): Promise<AssetEntity | null> {
    const repo = this.assetRepository(manager);
    const patch: Partial<AssetEntity> = {};
    if (dto.name !== undefined) patch.name = dto.name.trim();
    if (dto.vendor !== undefined) patch.vendor = dto.vendor.trim() === '' ? null : dto.vendor.trim();
    if (dto.product !== undefined) patch.product = dto.product.trim() === '' ? null : dto.product.trim();
    if (dto.version !== undefined) patch.version = dto.version.trim() === '' ? null : dto.version.trim();
    if (dto.criticality !== undefined) patch.criticality = dto.criticality;
    if (dto.status !== undefined) patch.status = dto.status;
    if (dto.url !== undefined) patch.url = dto.url.trim() === '' ? null : dto.url.trim();
    if (dto.ipAddress !== undefined) patch.ipAddress = dto.ipAddress?.trim() || null;
    if (dto.projectId !== undefined) patch.projectId = dto.projectId ?? null;
    if (dto.parentAssetId !== undefined) patch.parentAssetId = dto.parentAssetId ?? null;
    if (Object.keys(patch).length === 0) {
      return this.findById(id, manager);
    }
    await repo.update({ id }, patch);
    // ADR-0033: the link table is authoritative, `assets.project_id` is the
    // transitional mirror every current reader still uses.
    if (dto.projectId !== undefined) {
      await this.replaceProjectLink(id, dto.projectId ?? null, manager);
    }
    return this.findById(id, manager);
  }

  /**
   * Replace the asset's project links with a single one. A project link is an
   * object of its own (ADR-0033), so this is a delete-and-insert inside the
   * caller's transaction, never an in-place edit that could leave two rows.
   */
  private async replaceProjectLink(
    assetId: number,
    projectId: number | null,
    manager?: EntityManager,
  ): Promise<void> {
    const repo = manager ? manager.getRepository(ProjectAssetEntity) : this.projectAssetRepo;
    await repo.delete({ assetId });
    if (projectId != null) {
      await repo.save(repo.create({ projectId, assetId }));
    }
  }

  async setStatus(id: number, status: AssetStatus, manager?: EntityManager): Promise<boolean> {
    const result = await this.assetRepository(manager).update({ id }, { status });
    return (result.affected ?? 0) > 0;
  }

  async deleteById(id: number, manager?: EntityManager): Promise<boolean> {
    const result = await this.assetRepository(manager).delete({ id });
    return (result.affected ?? 0) > 0;
  }

  findVulns(assetId: number): Promise<AssetVulnEntity[]> {
    return this.assetVulnRepo.find({
      where: { assetId },
      relations: { cve: true },
      order: { createdAt: 'DESC' },
    });
  }

  findVulnsForAssets(assetIds: number[]): Promise<AssetVulnEntity[]> {
    if (!assetIds.length) return Promise.resolve([]);
    return this.assetVulnRepo.createQueryBuilder('assetVuln')
      .leftJoinAndSelect('assetVuln.cve', 'cve')
      .select([
        'assetVuln.id',
        'assetVuln.assetId',
        'assetVuln.cveId',
        'assetVuln.status',
        'cve.id',
        'cve.severity',
        'cve.cvssScore',
        'cve.published',
      ])
      .where('assetVuln.assetId IN (:...assetIds)', { assetIds })
      .orderBy('assetVuln.createdAt', 'DESC')
      .getMany();
  }

  findVulnById(id: number, manager?: EntityManager): Promise<AssetVulnEntity | null> {
    return this.vulnRepository(manager).findOne({ where: { id } });
  }

  saveVuln(row: AssetVulnEntity, manager?: EntityManager): Promise<AssetVulnEntity> {
    return this.vulnRepository(manager).save(row);
  }

  findTechs(assetId: number, manager?: EntityManager): Promise<AssetTechEntity[]> {
    return this.techRepository(manager).find({ where: { assetId }, order: { detectedAt: 'ASC' } });
  }

  findTechsForAssets(assetIds: number[]): Promise<AssetTechEntity[]> {
    if (!assetIds.length) return Promise.resolve([]);
    return this.techRepo.createQueryBuilder('assetTech')
      .where('assetTech.assetId IN (:...assetIds)', { assetIds })
      .orderBy('assetTech.detectedAt', 'ASC')
      .getMany();
  }

  findTechById(id: number, manager?: EntityManager): Promise<AssetTechEntity | null> {
    return this.techRepository(manager).findOne({ where: { id } });
  }

  async updateTechVersion(id: number, version: string | null, manager?: EntityManager): Promise<void> {
    await this.techRepository(manager).update({ id }, { version });
  }

  async replaceTechs(assetId: number, techs: DetectedTech[], manager?: EntityManager): Promise<AssetTechEntity[]> {
    const repo = this.techRepository(manager);
    await repo.delete({ assetId });
    if (techs.length === 0) {
      return [];
    }
    return repo.save(
      techs.map((tech) =>
        repo.create({
          assetId,
          name: tech.name,
          vendor: tech.vendor,
          product: tech.product,
          version: tech.version,
          confidence: tech.confidence,
          matchable: tech.matchable,
          icon: tech.icon || null,
        }),
      ),
    );
  }

  /**
   * Append one detection attempt and, when it succeeded, the technologies it saw
   * (ADR-0033). Append-only: `asset_techs` is the current inventory, this is the
   * history that answers "when did this technology first appear".
   */
  async recordDetection(
    assetId: number,
    status: 'succeeded' | 'failed',
    techs: DetectedTech[],
    startedAt: Date,
    errorType: string | null = null,
    manager?: EntityManager,
  ): Promise<AssetDetectionRunEntity> {
    const runRepo = manager ? manager.getRepository(AssetDetectionRunEntity) : this.runRepo;
    const run = await runRepo.save(
      runRepo.create({
        assetId,
        status,
        detectedCount: techs.length,
        errorType,
        startedAt,
        finishedAt: new Date(),
      }),
    );
    if (status === 'succeeded' && techs.length > 0) {
      const observationRepo = manager
        ? manager.getRepository(AssetTechObservationEntity)
        : this.observationRepo;
      await observationRepo.save(
        techs.map((tech) =>
          observationRepo.create({
            runId: run.id,
            assetId,
            name: tech.name,
            vendor: tech.vendor,
            product: tech.product,
            version: tech.version,
            confidence: tech.confidence,
            observedAt: run.finishedAt ?? new Date(),
          }),
        ),
      );
    }
    return run;
  }

  findDetections(assetId: number): Promise<AssetDetectionRunEntity[]> {
    return this.runRepo.find({ where: { assetId }, order: { startedAt: 'DESC' } });
  }

  private assetRepository(manager?: EntityManager): Repository<AssetEntity> {
    return manager ? manager.getRepository(AssetEntity) : this.assetRepo;
  }

  private vulnRepository(manager?: EntityManager): Repository<AssetVulnEntity> {
    return manager ? manager.getRepository(AssetVulnEntity) : this.assetVulnRepo;
  }

  private techRepository(manager?: EntityManager): Repository<AssetTechEntity> {
    return manager ? manager.getRepository(AssetTechEntity) : this.techRepo;
  }
}
