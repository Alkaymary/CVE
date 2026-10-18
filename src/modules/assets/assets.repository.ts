import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DetectedTech } from '../../core/contracts/tech.contracts';
import { AssetEntity, AssetStatus } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity, VulnStatus } from '../../core/entities/asset-vuln.entity';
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
    @InjectRepository(AssetEntity) private readonly assetRepo: Repository<AssetEntity>,
    @InjectRepository(AssetTechEntity) private readonly techRepo: Repository<AssetTechEntity>,
    @InjectRepository(AssetVulnEntity) private readonly assetVulnRepo: Repository<AssetVulnEntity>,
  ) {}

  createAsset(dto: CreateAssetDto): Promise<AssetEntity> {
    return this.assetRepo.save(
      this.assetRepo.create({
        name: dto.name,
        vendor: dto.vendor ?? null,
        product: dto.product ?? null,
        version: dto.version ?? null,
        url: dto.url ?? null,
        serviceId: dto.serviceId ?? null,
        taskId: dto.taskId ?? null,
        criticality: dto.criticality ?? 'medium',
        status: AssetStatus.ACTIVE,
      }),
    );
  }

  async setUrl(assetId: number, url: string): Promise<void> {
    await this.assetRepo.update({ id: assetId }, { url });
  }

  findAll(): Promise<AssetEntity[]> {
    return this.assetRepo.find({ order: { createdAt: 'DESC' } });
  }

  findByStatus(status: AssetStatus): Promise<AssetEntity[]> {
    return this.assetRepo.find({ where: { status }, order: { createdAt: 'DESC' } });
  }

  findById(id: number): Promise<AssetEntity | null> {
    return this.assetRepo.findOne({ where: { id } });
  }

  async updateAsset(id: number, dto: UpdateAssetDto): Promise<AssetEntity | null> {
    const patch: Partial<AssetEntity> = {};
    if (dto.vendor !== undefined) patch.vendor = dto.vendor.trim() === '' ? null : dto.vendor.trim();
    if (dto.product !== undefined) patch.product = dto.product.trim() === '' ? null : dto.product.trim();
    if (dto.version !== undefined) patch.version = dto.version.trim() === '' ? null : dto.version.trim();
    if (dto.criticality !== undefined) patch.criticality = dto.criticality;
    if (dto.status !== undefined) patch.status = dto.status;
    if (dto.url !== undefined) patch.url = dto.url.trim() === '' ? null : dto.url.trim();
    if (Object.keys(patch).length === 0) {
      return this.findById(id);
    }
    await this.assetRepo.update({ id }, patch);
    return this.findById(id);
  }

  async setStatus(id: number, status: AssetStatus): Promise<boolean> {
    const result = await this.assetRepo.update({ id }, { status });
    return (result.affected ?? 0) > 0;
  }

  async deleteById(id: number): Promise<boolean> {
    const result = await this.assetRepo.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  findVulns(assetId: number): Promise<AssetVulnEntity[]> {
    return this.assetVulnRepo.find({
      where: { assetId },
      relations: { cve: true },
      order: { createdAt: 'DESC' },
    });
  }

  findVulnById(id: number): Promise<AssetVulnEntity | null> {
    return this.assetVulnRepo.findOne({ where: { id } });
  }

  saveVuln(row: AssetVulnEntity): Promise<AssetVulnEntity> {
    return this.assetVulnRepo.save(row);
  }

  findTechs(assetId: number): Promise<AssetTechEntity[]> {
    return this.techRepo.find({ where: { assetId }, order: { detectedAt: 'ASC' } });
  }

  findTechById(id: number): Promise<AssetTechEntity | null> {
    return this.techRepo.findOne({ where: { id } });
  }

  async updateTechVersion(id: number, version: string | null): Promise<void> {
    await this.techRepo.update({ id }, { version });
  }

  async replaceTechs(assetId: number, techs: DetectedTech[]): Promise<AssetTechEntity[]> {
    await this.techRepo.delete({ assetId });
    if (techs.length === 0) {
      return [];
    }
    return this.techRepo.save(
      techs.map((tech) =>
        this.techRepo.create({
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
}
