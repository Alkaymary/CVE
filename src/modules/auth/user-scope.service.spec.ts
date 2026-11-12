import assert from 'node:assert/strict';
import { test } from 'node:test';
import { UserScopeService } from './user-scope.service';

function serviceWith(stubs: {
  direct?: unknown[];
  topology?: unknown[];
  assets?: unknown[];
  services?: unknown[];
  tasks?: unknown[];
}) {
  const direct = { find: async () => stubs.direct ?? [] };
  const topology = { find: async () => stubs.topology ?? [] };
  const assets = { find: async () => stubs.assets ?? [] };
  const services = { find: async () => stubs.services ?? [] };
  const tasks = { find: async () => stubs.tasks ?? [] };
  const containers = { findOne: async () => ({ id: 1 }) };
  return new UserScopeService(
    direct as never,
    topology as never,
    assets as never,
    services as never,
    tasks as never,
    containers as never,
  );
}

test('admin and unrestricted accounts resolve to all assets', async () => {
  const service = serviceWith({});
  assert.deepEqual(await service.resolve({ id: 1, role: 'admin' }), {
    all: true,
    assetIds: [],
    topology: { containers: [], services: [], tasks: [] },
  });
  assert.deepEqual(await service.resolve({ id: 2, role: 'viewer', scopeAll: true }), {
    all: true,
    assetIds: [],
    topology: { containers: [], services: [], tasks: [] },
  });
  assert.equal(await service.allowedAssetIds({ id: 2, role: 'viewer', scopeAll: true }), null);
});

test('direct asset grants are returned for a scoped account', async () => {
  const service = serviceWith({ direct: [{ assetId: 3 }, { assetId: 5 }], assets: [{ id: 3 }, { id: 5 }] });
  assert.deepEqual(await service.resolve({ id: 2, role: 'viewer', scopeAll: false }), {
    all: false,
    assetIds: [3, 5],
    topology: { containers: [], services: [], tasks: [] },
  });
});

test('a service grant expands to its tasks and their assets', async () => {
  const service = serviceWith({
    topology: [{ kind: 'service', refId: 4 }],
    tasks: [{ id: 6, serviceId: 4 }],
    assets: [{ id: 17 }],
  });
  assert.deepEqual(await service.resolve({ id: 2, role: 'viewer', scopeAll: false }), {
    all: false,
    assetIds: [17],
    topology: { containers: [], services: [4], tasks: [6] },
  });
});

test('a container grant expands through services down to assets', async () => {
  const service = serviceWith({
    topology: [{ kind: 'container', refId: 2 }],
    services: [{ id: 4, containerId: 2 }],
    tasks: [],
    assets: [{ id: 17 }],
  });
  assert.deepEqual(await service.resolve({ id: 2, role: 'viewer', scopeAll: false }), {
    all: false,
    assetIds: [17],
    topology: { containers: [2], services: [4], tasks: [] },
  });
});

test('assertAsset rejects assets outside the resolved scope', async () => {
  const service = serviceWith({ direct: [{ assetId: 3 }], assets: [{ id: 3 }] });
  await service.assertAsset({ id: 2, role: 'viewer', scopeAll: false }, 3);
  await assert.rejects(
    service.assertAsset({ id: 2, role: 'viewer', scopeAll: false }, 4),
    /outside the assets assigned/,
  );
});
