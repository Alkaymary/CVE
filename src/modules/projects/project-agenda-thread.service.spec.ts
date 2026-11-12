import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ProjectAgendaEventEntity,
  ProjectAgendaMessageEntity,
  ProjectAgendaMessageFileEntity,
} from '../../core/entities/project-agenda-message.entity';
import { ProjectAgendaThreadService } from './project-agenda-thread.service';

interface Row { id?: number; [key: string]: unknown }

/** A repository double that honours the order and take the service asks for. */
function repo<T extends Row>(rows: T[]) {
  let sequence = rows.length;
  const equals = (left: unknown, right: unknown): boolean => {
    if (right && typeof right === 'object' && '_value' in (right as Record<string, unknown>)) {
      const value = (right as { _value: unknown })._value;
      return Array.isArray(value) ? value.includes(left) : left === value;
    }
    return left === right;
  };
  const matches = (row: T, where?: Record<string, unknown>) => !where
    || Object.entries(where).every(([key, value]) => equals(row[key], value));
  const saveOne = (value: T): T => {
    if (value.id === undefined) {
      sequence += 1;
      value.id = sequence;
      rows.push(value);
    } else {
      const index = rows.findIndex((row) => row.id === value.id);
      if (index >= 0) rows[index] = value;
      else rows.push(value);
    }
    return value;
  };
  return {
    rows,
    find: async (options?: {
      where?: Record<string, unknown>;
      order?: Record<string, 'ASC' | 'DESC'>;
      take?: number;
    }) => {
      let found = rows.filter((row) => matches(row, options?.where));
      if (options?.order) {
        found = [...found].sort((left, right) => {
          for (const [key, direction] of Object.entries(options.order!)) {
            const a = left[key];
            const b = right[key];
            if (a === b) continue;
            const result = new Date(String(a)).getTime() - new Date(String(b)).getTime();
            return direction === 'DESC' ? -result : result;
          }
          return 0;
        });
      }
      return options?.take ? found.slice(0, options.take) : found;
    },
    findOne: async (options?: { where?: Record<string, unknown> }) => rows.find((row) => matches(row, options?.where)) ?? null,
    create: (value: T) => value,
    save: async (value: T | T[]): Promise<T | T[]> => (Array.isArray(value) ? value.map(saveOne) : saveOne(value)),
    delete: async (criteria: Record<string, unknown>) => {
      let removed = 0;
      for (let index = rows.length - 1; index >= 0; index -= 1) {
        if (matches(rows[index], criteria)) {
          rows.splice(index, 1);
          removed += 1;
        }
      }
      return { affected: removed };
    },
  };
}

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

function build(status = 'active') {
  const messages = repo<Row>([]);
  const files = repo<Row>([]);
  const events = repo<Row>([]);
  const users = repo<Row>([
    { id: 4, username: 'ali', displayName: 'Ali Hassan', isActive: true },
    { id: 6, username: 'sara', displayName: 'Sara Nabil', isActive: true },
  ]);
  const repositories = new Map<unknown, unknown>([
    [ProjectAgendaMessageEntity, messages],
    [ProjectAgendaMessageFileEntity, files],
    [ProjectAgendaEventEntity, events],
  ]);
  (messages as unknown as Record<string, unknown>).manager = {
    transaction: async <R>(work: (manager: unknown) => Promise<R>): Promise<R> => work({
      getRepository: (entity: unknown) => repositories.get(entity),
    }),
  };
  const item = {
    id: 5,
    projectId: 10,
    title: 'Retest',
    status: 'planned',
    kind: 'task',
    createdAt: new Date('2026-11-01T09:00:00.000Z'),
    createdByUserId: 4,
  };
  const project = { id: 10, workspaceId: 1, status, key: 'ASM-001', name: 'Platform' };
  let archived = status === 'archived';
  const agenda = {
    context: async () => ({
      item,
      project: { ...project, status: archived ? 'archived' : 'active' },
      scoped: true,
    }),
    render: async () => ({ id: item.id, title: item.title, assignees: [], assets: [] }),
  };
  const audit = { record: async () => undefined };
  const service = new ProjectAgendaThreadService(
    messages as never,
    messages as never,
    files as never,
    files as never,
    events as never,
    events as never,
    users as never,
    agenda as never,
    audit as never,
  );
  return {
    service,
    messages,
    files,
    events,
    author: { id: 4, role: 'analyst', workspaceId: 1 },
    stranger: { id: 6, role: 'analyst', workspaceId: 1 },
    archive: () => { archived = true; },
  };
}

describe('agenda thread service', () => {
  it('stores a message with its attachments and one history entry', async () => {
    const { service, files, events, author } = build();
    const message = await service.post(author as never, 5, { body: 'Please re-check.' }, [
      { originalname: 'shot.png', size: PNG.length, buffer: PNG },
    ]);
    assert.equal(message.body, 'Please re-check.');
    assert.equal(message.authorName, 'Ali Hassan');
    assert.equal(message.files.length, 1);
    assert.equal(message.files[0].filename, 'shot.png');
    assert.equal(message.files[0].mime, 'image/png');
    assert.equal(message.canDelete, true);
    assert.equal(files.rows.length, 1);
    assert.equal(events.rows.length, 1);
    assert.equal(events.rows[0].kind, 'message');
    assert.deepEqual(events.rows[0].changes, { chars: 16, files: ['shot.png'] });
  });

  it('refuses an empty message, too many files and a refused file type', async () => {
    const { service, author } = build();
    await assert.rejects(() => service.post(author as never, 5, {}), /text, an attachment/);
    const files = Array.from({ length: 4 }, (_, index) => ({
      originalname: `shot${index}.png`,
      size: PNG.length,
      buffer: PNG,
    }));
    await assert.rejects(() => service.post(author as never, 5, { body: 'x' }, files), /at most 3 files/);
    await assert.rejects(
      () => service.post(author as never, 5, { body: 'x' }, [{
        originalname: 'page.html',
        size: 20,
        buffer: Buffer.from('<html></html>'),
      }]),
      /not allowed/,
    );
  });

  it('writes nothing when any attachment is refused', async () => {
    const { service, messages, files, author } = build();
    await assert.rejects(
      () => service.post(author as never, 5, { body: 'mixed' }, [
        { originalname: 'shot.png', size: PNG.length, buffer: PNG },
        { originalname: 'bad.svg', size: 10, buffer: Buffer.from('<svg/>') },
      ]),
      /not allowed/,
    );
    assert.equal(messages.rows.length, 0, 'a rejected attachment must not leave a message');
    assert.equal(files.rows.length, 0);
  });

  it('returns the messages oldest first with a creation history', async () => {
    const { service, author } = build();
    await service.post(author as never, 5, { body: 'first' }, []);
    await service.post(author as never, 5, { body: 'second' }, []);
    const thread = await service.thread(author as never, 5);
    assert.deepEqual(thread.messages.map((message) => message.body), ['first', 'second']);
    assert.equal(thread.truncated.messages, false);
    assert.equal(thread.canPost, true);
    assert.equal(thread.limits.files, 3);
  });

  it('derives a creation entry for an item that predates the history', async () => {
    const { service, author } = build();
    const thread = await service.thread(author as never, 5);
    assert.equal(thread.events.length, 1);
    assert.equal(thread.events[0].kind, 'created');
    assert.equal(thread.events[0].actorName, 'Ali Hassan');
    assert.equal(thread.events[0].createdAt.toISOString(), '2026-11-01T09:00:00.000Z');
  });

  it('keeps an archived conversation readable but refuses a post', async () => {
    const { service, author, archive } = build();
    await service.post(author as never, 5, { body: 'before archive' }, []);
    archive();
    const thread = await service.thread(author as never, 5);
    assert.equal(thread.messages.length, 1);
    assert.equal(thread.canPost, false);
    await assert.rejects(
      () => service.post(author as never, 5, { body: 'after archive' }, []),
      /readable, not writable/,
    );
  });

  it('lets the author delete a message and refuses a stranger', async () => {
    const { service, author, stranger, messages, files } = build();
    const message = await service.post(author as never, 5, { body: 'mine' }, [
      { originalname: 'shot.png', size: PNG.length, buffer: PNG },
    ]);
    await assert.rejects(
      () => service.removeMessage(stranger as never, 5, message.id),
      /Only the author/,
    );
    await service.removeMessage(author as never, 5, message.id);
    assert.equal(messages.rows.length, 0);
    assert.equal(files.rows.length, 0, 'the attachments go with the message');
  });

  it('lets a project manager remove a message written by someone else', async () => {
    const { service, author } = build();
    const message = await service.post(author as never, 5, { body: 'handover note' }, []);
    const manager = {
      id: 6,
      role: 'manager',
      workspaceId: 1,
      permissions: ['projects:view', 'projects:manage'],
    };
    const thread = await service.thread(manager as never, 5);
    assert.equal(thread.messages[0].canDelete, true, 'a manager sees the control on any message');
    await service.removeMessage(manager as never, 5, message.id);
    assert.equal((await service.thread(manager as never, 5)).messages.length, 0);
  });

  it('scopes an attachment to its own message and item', async () => {
    const { service, author } = build();
    const message = await service.post(author as never, 5, { body: 'with file' }, [
      { originalname: 'shot.png', size: PNG.length, buffer: PNG },
    ]);
    const stored = message.files[0];
    const fetched = await service.file(author as never, 5, message.id, stored.id);
    assert.equal(fetched.filename, 'shot.png');
    assert.deepEqual(Buffer.from(fetched.data), PNG);
    await assert.rejects(
      () => service.file(author as never, 5, message.id + 99, stored.id),
      /not found/,
    );
  });
});
