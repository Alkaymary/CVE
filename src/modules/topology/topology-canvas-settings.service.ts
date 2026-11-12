import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { Repository } from 'typeorm';
import { TopologyCanvasSettingsEntity } from './topology-canvas-settings.entity';
import { UpdateTopologyCanvasSettingsDto } from './topology-canvas-settings.dto';
import { validateCanvasImage } from './topology-canvas.service';

@Injectable()
export class TopologyCanvasSettingsService {
  constructor(
    @InjectTenantRepository(TopologyCanvasSettingsEntity)
    private readonly settings: Repository<TopologyCanvasSettingsEntity>,
  ) {}

  async get(workspaceId: number): Promise<TopologyCanvasSettingsEntity> {
    return (await this.settings.findOneBy({ workspaceId })) ?? this.settings.create({
      workspaceId,
      name: 'Infrastructure',
      representationName: 'Security infrastructure',
      logoDataUrl: null,
    });
  }

  async update(workspaceId: number, dto: UpdateTopologyCanvasSettingsDto): Promise<TopologyCanvasSettingsEntity> {
    let settings = await this.settings.findOneBy({ workspaceId });
    if (!settings) settings = this.settings.create({ workspaceId, name: 'Infrastructure', representationName: 'Security infrastructure', logoDataUrl: null });
    if (dto.name !== undefined) settings.name = dto.name.trim() || settings.name;
    if (dto.representationName !== undefined) settings.representationName = dto.representationName.trim();
    if (dto.logoDataUrl !== undefined) settings.logoDataUrl = dto.logoDataUrl === null ? null : validateCanvasImage(dto.logoDataUrl);
    return this.settings.save(settings);
  }
}
