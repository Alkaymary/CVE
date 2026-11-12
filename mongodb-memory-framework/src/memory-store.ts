import {
  MongoClient,
  ObjectId,
  type Collection,
  type Db,
  type Filter,
} from 'mongodb';
import { createHash } from 'node:crypto';
import type {
  MemoryDocument,
  MemoryResult,
  MemoryScope,
  MemoryScopeContext,
  MemoryType,
  SearchScope,
} from './memory-types.js';

export interface MemoryStoreOptions {
  uri: string;
  database: string;
  collection: string;
  serverSelectionTimeoutMS?: number;
}

export interface StoreAddResult {
  memory: MemoryResult;
  inserted: boolean;
}

export class MongoMemoryStore {
  readonly #client: MongoClient;
  readonly #databaseName: string;
  readonly #collectionName: string;
  #database?: Db;
  #collection?: Collection<MemoryDocument>;
  #ready?: Promise<Collection<MemoryDocument>>;

  constructor(options: MemoryStoreOptions) {
    this.#client = new MongoClient(options.uri, {
      serverSelectionTimeoutMS: options.serverSelectionTimeoutMS ?? 1_500,
      connectTimeoutMS: options.serverSelectionTimeoutMS ?? 1_500,
      appName: 'opencode-mongodb-memory',
      maxPoolSize: 5,
    });
    this.#databaseName = options.database;
    this.#collectionName = options.collection;
  }

  async add(input: {
    scope: MemoryScope;
    scopeId: string;
    projectName: string;
    type: MemoryType;
    content: string;
    tags: string[];
  }): Promise<StoreAddResult> {
    const collection = await this.#getCollection();
    const fingerprint = createHash('sha256')
      .update(input.content.normalize('NFKC').replace(/\s+/g, ' ').trim().toLocaleLowerCase())
      .digest('hex');
    const now = new Date();
    const doc: Omit<MemoryDocument, '_id'> = {
      ...input,
      fingerprint,
      createdAt: now,
      updatedAt: now,
    };

    let inserted = false;
    try {
      const result = await collection.updateOne(
        { scopeId: input.scopeId, fingerprint },
        { $setOnInsert: doc },
        { upsert: true },
      );
      inserted = result.upsertedCount === 1;
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }

    const saved = await collection.findOne({ scopeId: input.scopeId, fingerprint });
    if (!saved) throw new Error('Saved memory could not be read back.');
    return { memory: toMemoryResult(saved), inserted };
  }

  async search(
    query: string,
    context: MemoryScopeContext,
    scope: SearchScope,
    limit: number,
  ): Promise<MemoryResult[]> {
    const collection = await this.#getCollection();
    const scopeIds = scopeIdsFor(context, scope);
    const rows = await collection
      .find({ $text: { $search: query }, scopeId: { $in: scopeIds } })
      .project<MemoryDocument & { score: number }>({ score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' }, updatedAt: -1 })
      .limit(limit)
      .toArray();
    return rows.map((row) => toMemoryResult(row, row.score));
  }

  async list(
    context: MemoryScopeContext,
    scope: SearchScope,
    limit: number,
  ): Promise<MemoryResult[]> {
    const collection = await this.#getCollection();
    const rows = await collection
      .find({ scopeId: { $in: scopeIdsFor(context, scope) } })
      .sort({ updatedAt: -1, _id: -1 })
      .limit(limit)
      .toArray();
    return rows.map((row) => toMemoryResult(row));
  }

  async forget(id: string, context: MemoryScopeContext): Promise<boolean> {
    if (!ObjectId.isValid(id)) return false;
    const collection = await this.#getCollection();
    const result = await collection.deleteOne({
      _id: new ObjectId(id),
      scopeId: { $in: scopeIdsFor(context, 'all') },
    });
    return result.deletedCount === 1;
  }

  async status(context: MemoryScopeContext): Promise<{
    connected: true;
    database: string;
    collection: string;
    projectMemories: number;
    personalMemories: number;
  }> {
    const collection = await this.#getCollection();
    await this.#database?.command({ ping: 1 });
    const [projectMemories, personalMemories] = await Promise.all([
      collection.countDocuments({ scopeId: context.projectId }),
      collection.countDocuments({ scopeId: context.personalId }),
    ]);
    return {
      connected: true,
      database: this.#databaseName,
      collection: this.#collectionName,
      projectMemories,
      personalMemories,
    };
  }

  async close(): Promise<void> {
    await this.#client.close();
    this.#database = undefined;
    this.#collection = undefined;
    this.#ready = undefined;
  }

  async #getCollection(): Promise<Collection<MemoryDocument>> {
    if (this.#collection) return this.#collection;
    if (!this.#ready) {
      this.#ready = (async () => {
        await this.#client.connect();
        this.#database = this.#client.db(this.#databaseName);
        const collection = this.#database.collection<MemoryDocument>(this.#collectionName);
        await collection.createIndex({ scopeId: 1, fingerprint: 1 }, { unique: true });
        await collection.createIndex(
          { content: 'text', tags: 'text', type: 'text' },
          { name: 'memory_text_search', default_language: 'none' },
        );
        this.#collection = collection;
        return collection;
      })();
    }
    try {
      return await this.#ready;
    } catch (error) {
      this.#ready = undefined;
      throw error;
    }
  }
}

export function scopeIdsFor(context: MemoryScopeContext, scope: SearchScope): string[] {
  if (scope === 'project') return [context.projectId];
  if (scope === 'personal') return [context.personalId];
  return [context.projectId, context.personalId];
}

function toMemoryResult(
  document: MemoryDocument & { score?: number },
  score = document.score,
): MemoryResult {
  return {
    id: document._id.toHexString(),
    scope: document.scope,
    type: document.type,
    content: document.content,
    tags: document.tags,
    ...(typeof score === 'number' ? { score } : {}),
    createdAt: document.createdAt.toISOString(),
    updatedAt: document.updatedAt.toISOString(),
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'code' in error &&
      (error as { code?: unknown }).code === 11000,
  );
}
