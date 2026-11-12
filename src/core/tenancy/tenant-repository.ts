import { Inject, Injectable } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { DataSource, EntityManager, EntityTarget, ObjectLiteral, Repository } from 'typeorm';
import { currentTenant } from './tenant-context';

/** Prefix used for the per-entity repository provider tokens. */
const TOKEN_PREFIX = 'TENANT_REPOSITORY:';

export function tenantRepositoryToken(entity: EntityTarget<ObjectLiteral>): string {
  const name = typeof entity === 'function' ? entity.name : String(entity);
  return `${TOKEN_PREFIX}${name}`;
}

/** Injects the department-aware repository for one entity. */
export function InjectTenantRepository(entity: EntityTarget<ObjectLiteral>): ParameterDecorator {
  return Inject(tenantRepositoryToken(entity));
}

/**
 * A repository that resolves its DataSource when a method is called, not when
 * it is injected: the department context is only known per request. Without a
 * context it behaves exactly like the control repository, so tests and
 * background jobs keep working unchanged.
 */
export function createTenantRepository<T extends ObjectLiteral>(
  entity: EntityTarget<T>,
  control: DataSource,
): Repository<T> {
  return new Proxy({} as Repository<T>, {
    get(_target, property) {
      const source = currentTenant()?.dataSource ?? control;
      const repository = source.getRepository(entity);
      const value = (repository as unknown as Record<string | symbol, unknown>)[property];
      return typeof value === 'function' ? value.bind(repository) : value;
    },
  });
}

export function tenantRepositoryProvider(entity: EntityTarget<ObjectLiteral>) {
  return {
    provide: tenantRepositoryToken(entity),
    useFactory: (control: DataSource) => createTenantRepository(entity, control),
    inject: [getDataSourceToken()],
  };
}

/**
 * Switches transactional work to the department DataSource.
 *
 * Control-plane work keeps using the injected DataSource; anything that touches
 * assets, findings, topology, diagrams or projects must go through here so it
 * lands in the same schema as the rows it reads.
 */
@Injectable()
export class TenantDb {
  constructor(@Inject(getDataSourceToken()) private readonly control: DataSource) {}

  get source(): DataSource {
    return currentTenant()?.dataSource ?? this.control;
  }

  getRepository<T extends ObjectLiteral>(entity: EntityTarget<T>): Repository<T> {
    return this.source.getRepository(entity);
  }

  transaction<T>(work: (manager: EntityManager) => Promise<T>): Promise<T> {
    return this.source.transaction(work);
  }

  query<T = unknown>(sql: string, parameters?: unknown[]): Promise<T> {
    return this.source.query(sql, parameters as never[]) as Promise<T>;
  }
}
