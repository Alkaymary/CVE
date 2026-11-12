import type {
  AddMemoryInput,
  MemoryResult,
  MemoryScope,
  MemoryScopeContext,
  MemoryType,
  SearchScope,
} from './memory-types.js';
import { MEMORY_TYPES } from './memory-types.js';
import { isEntirelyPrivate, normalizeMemoryContent, normalizeRecallQuery, normalizeTags } from './privacy.js';
import { MongoMemoryStore } from './memory-store.js';

export class MemoryService {
  constructor(
    private readonly store: MongoMemoryStore,
    private readonly context: MemoryScopeContext,
  ) {}

  async add(input: AddMemoryInput): Promise<{ memory: MemoryResult; inserted: boolean }> {
    if (input.scope !== undefined && input.scope !== 'project' && input.scope !== 'personal') {
      throw new Error('Scope must be project or personal.');
    }
    if (input.type !== undefined && !isMemoryType(input.type)) {
      throw new Error(`Type must be one of: ${MEMORY_TYPES.join(', ')}.`);
    }
    const scope: MemoryScope = input.scope ?? 'project';
    const content = normalizeMemoryContent(input.content);
    return this.store.add({
      scope,
      scopeId: scope === 'project' ? this.context.projectId : this.context.personalId,
      projectName: this.context.projectName,
      type: input.type ?? 'note',
      content,
      tags: normalizeTags(input.tags),
    });
  }

  async search(input: {
    query: string;
    scope?: SearchScope;
    limit?: number;
  }): Promise<MemoryResult[]> {
    const query = normalizeRecallQuery(input.query);
    if (query.length < 2 || isEntirelyPrivate(input.query)) return [];
    return this.store.search(query, this.context, normalizeScope(input.scope), normalizeLimit(input.limit));
  }

  list(input: { scope?: SearchScope; limit?: number } = {}): Promise<MemoryResult[]> {
    return this.store.list(this.context, normalizeScope(input.scope), normalizeLimit(input.limit));
  }

  forget(id: string): Promise<boolean> {
    return this.store.forget(id, this.context);
  }

  status(): ReturnType<MongoMemoryStore['status']> {
    return this.store.status(this.context);
  }

  close(): Promise<void> {
    return this.store.close();
  }
}

export function isMemoryType(value: unknown): value is MemoryType {
  return typeof value === 'string' && MEMORY_TYPES.some((type) => type === value);
}

function normalizeScope(scope: unknown): SearchScope {
  if (scope === undefined) return 'all';
  if (scope === 'project' || scope === 'personal' || scope === 'all') return scope;
  throw new Error('Scope must be project, personal, or all.');
}

function normalizeLimit(limit: unknown): number {
  if (limit === undefined) return 5;
  if (typeof limit !== 'number' || !Number.isFinite(limit)) {
    throw new Error('Limit must be a number.');
  }
  return Math.min(Math.max(Math.floor(limit), 1), 20);
}
