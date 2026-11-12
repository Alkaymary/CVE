import { IsIn, IsNumber, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import type { TopologyCanvasItemKind, TopologyCanvasItemTone } from '../../core/entities/topology-canvas-item.entity';

const ITEM_KINDS: TopologyCanvasItemKind[] = ['text', 'note', 'rectangle', 'ellipse', 'image'];
const ITEM_TONES: TopologyCanvasItemTone[] = ['neutral', 'blue', 'amber', 'green', 'red'];

export class CreateTopologyCanvasItemDto {
  @IsIn(ITEM_KINDS)
  kind: TopologyCanvasItemKind;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  content?: string;

  @IsOptional()
  @IsString()
  @MaxLength(45_000)
  imageDataUrl?: string;

  @IsOptional()
  @IsNumber()
  @Min(-100000)
  @Max(100000)
  x?: number;

  @IsOptional()
  @IsNumber()
  @Min(-100000)
  @Max(100000)
  y?: number;

  @IsOptional()
  @IsNumber()
  @Min(100)
  @Max(800)
  width?: number;

  @IsOptional()
  @IsNumber()
  @Min(80)
  @Max(600)
  height?: number;

  @IsOptional()
  @IsIn(ITEM_TONES)
  tone?: TopologyCanvasItemTone;
}

export class UpdateTopologyCanvasItemDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  content?: string;

  @IsOptional()
  @IsString()
  @MaxLength(45_000)
  imageDataUrl?: string;

  @IsOptional()
  @IsNumber()
  @Min(-100000)
  @Max(100000)
  x?: number;

  @IsOptional()
  @IsNumber()
  @Min(-100000)
  @Max(100000)
  y?: number;

  @IsOptional()
  @IsNumber()
  @Min(100)
  @Max(800)
  width?: number;

  @IsOptional()
  @IsNumber()
  @Min(80)
  @Max(600)
  height?: number;

  @IsOptional()
  @IsIn(ITEM_TONES)
  tone?: TopologyCanvasItemTone;
}
