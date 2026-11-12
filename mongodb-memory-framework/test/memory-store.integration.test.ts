import assert from 'node:assert/strict';
import test from 'node:test';
import { MongoClient } from 'mongodb';
import { MongoMemoryStore } from '../src/memory-store.js';
import { MemoryService } from '../src/memory-service.js';

const mongoUri = process.env.OPENCODE_MEMORY_TEST_URI;

test('persists, scopes, searches, de-duplicates, and deletes memories in MongoDB', {
  skip: !mongoUri,
  timeout: 30_000,
}, async (testContext) => {
  if (!mongoUri) {
    testContext.skip('OPENCODE_MEMORY_TEST_URI is not set.');
    return;
  }
  const databaseName = 'opencode_memory_framework_test';
  const store = new MongoMemoryStore({ uri: mongoUri, database: databaseName, collection: 'memories' });
  const cleanupClient = new MongoClient(mongoUri);
  const runId = `${process.pid}_${Date.now()}`;
  const context = {
    projectId: `project-a-${runId}`,
    personalId: `person-a-${runId}`,
    projectName: 'test-project',
  };
  const service = new MemoryService(store, context);

  try {
    const inserted = await service.add({
      content: 'The project uses MongoDB for OpenCode memory.',
      scope: 'project',
      type: 'architecture',
      tags: ['database'],
    });
    assert.equal(inserted.inserted, true);

    const duplicate = await service.add({
      content: 'The project uses MongoDB for OpenCode memory.',
      scope: 'project',
      type: 'architecture',
      tags: ['database'],
    });
    assert.equal(duplicate.inserted, false);
    assert.equal(duplicate.memory.id, inserted.memory.id);

    const matches = await service.search({ query: 'MongoDB OpenCode memory', scope: 'project' });
    assert.equal(matches.length, 1);
    assert.equal(matches[0]?.id, inserted.memory.id);
    assert.equal((await service.search({ query: 'MongoDB OpenCode memory', scope: 'personal' })).length, 0);

    const status = await service.status();
    assert.equal(status.connected, true);
    assert.equal(status.projectMemories, 1);

    assert.equal(await service.forget(inserted.memory.id), true);
    assert.equal(await service.forget(inserted.memory.id), false);
  } finally {
    await service.close();
    try {
      await cleanupClient.connect();
      await cleanupClient.db(databaseName).collection('memories').deleteMany({
        scopeId: { $in: [context.projectId, context.personalId] },
      });
    } finally {
      await cleanupClient.close();
    }
  }
});
