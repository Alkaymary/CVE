import type { ObjectId } from 'mongodb';

export const MEMORY_TYPES = [
  'note',
  'preference',
  'project-config',
  'architecture',
  'decision',
  'learned-pattern',
  'conversation',
] as const;

export type MemoryType = (typeof MEMORY_TYPES)[number];
export type MemoryScope = 'project' | 'personal';

export interface MemoryDocument {
  _id: ObjectId;
  scope: MemoryScope;
  scopeId: string;
  projectName: string;
  type: MemoryType;
  content: string;
  tags: string[];
  fingerprint: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemoryResult {
  id: string;
  scope: MemoryScope;
  type: MemoryType;
  content: string;
  tags: string[];
  score?: number;
  createdAt: string;
  updatedAt: string;
}

export interface MemoryScopeContext {
  projectId: string;
  personalId: string;
  projectName: string;
}

export interface AddMemoryInput {
  content: string;
  scope?: MemoryScope;
  type?: MemoryType;
  tags?: string[];
}

export type SearchScope = MemoryScope | 'all';
