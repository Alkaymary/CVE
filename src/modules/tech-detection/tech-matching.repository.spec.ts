import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TechMatchingRepository } from './tech-matching.repository';

describe('TechMatchingRepository.findMatchingCveIdsFor', () => {
  it('normalizes criteria to lowercase and keeps the vendor/product index usable', async () => {
    const clauses: Array<{ sql: string; params?: Record<string, unknown> }> = [];
    const rows = [{
      id: 1,
      cveId: 7,
      vulnerable: true,
      vendor: 'apache',
      product: 'http_server',
      version: '2.4.49',
      versionStartIncluding: null,
      versionStartExcluding: null,
      versionEndIncluding: null,
      versionEndExcluding: null,
    }];
    const query = {
      where(sql: string, params?: Record<string, unknown>) { clauses.push({ sql, params }); return this; },
      andWhere(sql: string, params?: Record<string, unknown>) { clauses.push({ sql, params }); return this; },
      getMany: async () => rows,
    };
    const cpeRepo = { createQueryBuilder: () => query };
    const repository = new TechMatchingRepository({} as never, {} as never, {} as never, cpeRepo as never);

    const matches = await repository.findMatchingCveIdsFor({ vendor: 'Apache', product: 'HTTP_Server', version: '2.4.49' });

    assert.deepEqual(matches, [7]);
    assert.deepEqual(clauses, [
      { sql: 'cpe.vulnerable = TRUE', params: undefined },
      { sql: 'cpe.vendor = :vendor', params: { vendor: 'apache' } },
      { sql: 'cpe.product = :product', params: { product: 'http_server' } },
    ]);
  });
});
