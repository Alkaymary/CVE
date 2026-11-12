import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsInt, IsNumber, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';

export type TopologyGroupMemberKind = 'container' | 'service' | 'task' | 'canvas-item';

export class TopologyGroupMemberDto {
  @IsIn(['container', 'service', 'task', 'canvas-item'])
  kind: TopologyGroupMemberKind;

  @IsInt()
  @Min(1)
  id: number;
}

export class CreateTopologyGroupDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => TopologyGroupMemberDto)
  members: TopologyGroupMemberDto[];
}

export class UpdateTopologyGroupDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name?: string;
}

export class TransformTopologyGroupDto {
  @IsOptional()
  @IsNumber()
  @Min(-100000)
  @Max(100000)
  deltaX?: number;

  @IsOptional()
  @IsNumber()
  @Min(-100000)
  @Max(100000)
  deltaY?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.5)
  @Max(2)
  scale?: number;
}
