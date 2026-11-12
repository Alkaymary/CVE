import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { Repository } from 'typeorm';
import { TopologyCanvasItemEntity } from '../../core/entities/topology-canvas-item.entity';
import { CreateTopologyCanvasItemDto, UpdateTopologyCanvasItemDto } from './topology-canvas.dto';

const MAX_IMAGE_DATA_URL_LENGTH = 45_000;
const MAX_CANVAS_ITEMS = 200;

export function validateCanvasImage(dataUrl: string): string {
  if (typeof dataUrl !== 'string') throw new BadRequestException('Invalid image data');
  if (dataUrl.length > MAX_IMAGE_DATA_URL_LENGTH) throw new BadRequestException('Image is too large; resize it before uploading');
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match) throw new BadRequestException('Only PNG, JPEG, and WebP images are supported');
  const bytes = Buffer.from(match[2], 'base64');
  const isPng = bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isWebp = bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  if (!(isPng || isJpeg || isWebp)) throw new BadRequestException('Image content does not match its declared type');
  return dataUrl;
}

@Injectable()
export class TopologyCanvasService {
  constructor(
    @InjectTenantRepository(TopologyCanvasItemEntity)
    private readonly items: Repository<TopologyCanvasItemEntity>,
  ) {}

  list(workspaceId?: number | null): Promise<TopologyCanvasItemEntity[]> {
    return this.items.find({
      where: workspaceId != null ? { workspaceId } : {},
      order: { id: 'ASC' },
      take: MAX_CANVAS_ITEMS,
    });
  }

  async create(dto: CreateTopologyCanvasItemDto, workspaceId?: number | null): Promise<TopologyCanvasItemEntity> {
    if (workspaceId == null) throw new BadRequestException('Select a workspace before adding canvas elements');
    if (await this.items.count({ where: { workspaceId } }) >= MAX_CANVAS_ITEMS) throw new BadRequestException('Canvas item limit reached');
    const defaults = dto.kind === 'text'
      ? { width: 220, height: 90, tone: 'neutral' as const }
      : dto.kind === 'image'
        ? { width: 320, height: 220, tone: 'neutral' as const }
      : dto.kind === 'note'
        ? { width: 240, height: 180, tone: 'amber' as const }
        : { width: 200, height: 140, tone: 'blue' as const };
    if (dto.kind === 'image' && !dto.imageDataUrl) throw new BadRequestException('An image is required');
    if (dto.kind !== 'image' && dto.imageDataUrl) throw new BadRequestException('Image data is allowed only on image elements');
    return this.items.save(this.items.create({
      kind: dto.kind,
      workspaceId,
      content: dto.content ?? '',
      imageDataUrl: dto.imageDataUrl ? validateCanvasImage(dto.imageDataUrl) : null,
      groupId: null,
      x: dto.x ?? 120,
      y: dto.y ?? 120,
      width: dto.width ?? defaults.width,
      height: dto.height ?? defaults.height,
      tone: dto.tone ?? defaults.tone,
    }));
  }

  async update(id: number, dto: UpdateTopologyCanvasItemDto, workspaceId?: number | null): Promise<TopologyCanvasItemEntity> {
    const item = await this.items.findOneBy(workspaceId != null ? { id, workspaceId } : { id });
    if (!item) throw new NotFoundException(`Canvas item ${id} not found`);
    if (dto.imageDataUrl !== undefined) {
      if (item.kind !== 'image') throw new BadRequestException('Image data is allowed only on image elements');
      item.imageDataUrl = validateCanvasImage(dto.imageDataUrl);
    }
    Object.assign(item, dto);
    return this.items.save(item);
  }

  async remove(id: number, workspaceId?: number | null): Promise<void> {
    const result = await this.items.delete(workspaceId != null ? { id, workspaceId } : { id });
    if ((result.affected ?? 0) === 0) throw new NotFoundException(`Canvas item ${id} not found`);
  }
}
