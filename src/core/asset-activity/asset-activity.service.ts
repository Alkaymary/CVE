import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, LessThan, Repository } from 'typeorm';
import {
  AssetActivityCategory,
  AssetActivityEntity,
  AssetActivityOutcome,
} from '../entities/asset-activity.entity';

export interface RecordAssetActivity {
  assetId: number;
  assetName: string;
  category: AssetActivityCategory;
  action: string;
  outcome: AssetActivityOutcome;
  details?: Record<string, unknown>;
  referenceId?: string | null;
}

export interface AssetActivityQuery {
  limit?: number;
  beforeId?: number;
  category?: AssetActivityCategory;
}

@Injectable()
export class AssetActivityService {
  constructor(
    @InjectRepository(AssetActivityEntity)
    private readonly repo: Repository<AssetActivityEntity>,
  ) {}

  record(input: RecordAssetActivity, manager?: EntityManager): Promise<AssetActivityEntity> {
    const repo = manager ? manager.getRepository(AssetActivityEntity) : this.repo;
    return repo.save(repo.create({
      ...input,
      details: input.details ?? {},
      referenceId: input.referenceId ?? null,
    }));
  }

  async list(assetId: number, query: AssetActivityQuery = {}) {
    const limit = Math.min(Math.max(query.limit ?? 50, 1), 100);
    const rows = await this.repo.find({
      where: {
        assetId,
        ...(query.category ? { category: query.category } : {}),
        ...(query.beforeId ? { id: LessThan(query.beforeId) } : {}),
      },
      order: { id: 'DESC' },
      take: limit + 1,
    });
    const hasMore = rows.length > limit;
    const items = rows.slice(0, limit);
    return {
      items,
      hasMore,
      nextBeforeId: hasMore ? items[items.length - 1]?.id ?? null : null,
    };
  }
}
