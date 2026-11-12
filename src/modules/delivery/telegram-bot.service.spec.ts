import { it } from 'node:test';
import assert from 'node:assert/strict';
import { TelegramBotService } from './telegram-bot.service';

it('verifies a source before saving and never returns encrypted credentials', async () => {
  const original = globalThis.fetch;
  let saves = 0;
  const repo = {
    create: (value: object) => value,
    save: async (value: object) => { saves++; return { id: 1, ...value }; },
  };
  const service = new TelegramBotService(repo as never,
    { count: async () => 0 } as never,
    { encrypt: () => 'encrypted-fixture' } as never,
    { get: () => undefined } as never);
  try {
    globalThis.fetch = async () => new Response(JSON.stringify({ ok: true, result: { is_bot: true, username: 'test_bot' } }));
    const result = await service.create({ name: 'Test source', botToken: '123:fixture' });
    assert.equal(result.username, '@test_bot');
    assert.equal(saves, 1);
    assert.ok(!JSON.stringify(result).includes('encrypted-fixture'));
    globalThis.fetch = async () => { throw new Error('sensitive transport details'); };
    await assert.rejects(service.create({ name: 'Failed source', botToken: '123:fixture' }), /Unable to verify Telegram bot/);
    assert.equal(saves, 1);
  } finally { globalThis.fetch = original; }
});

it('resolves credentials from the selected source and rejects unverified sources', async () => {
  const service = new TelegramBotService({
    findOne: async ({ where }: { where: { id: number } }) => ({
      active: true, verifiedAt: where.id === 1 ? new Date() : null, botTokenEncrypted: 'opaque',
    }),
  } as never, { count: async () => 0 } as never, { decrypt: () => 'selected-source-token' } as never, {} as never);
  assert.equal(await service.getToken(1), 'selected-source-token');
  await assert.rejects(service.getToken(2), /unverified/);
  await assert.rejects(service.getToken(NaN), /Invalid Telegram bot ID/);
});

it('refuses to delete a bot that subscriptions still use', async () => {
  const service = new TelegramBotService({
    findOne: async () => ({ id: 4, workspaceId: 2 }),
    delete: async () => ({ affected: 1 }),
  } as never, { count: async () => 2 } as never, {} as never, {} as never);
  await assert.rejects(() => service.remove(4, 2), /2 subscriptions still use this bot/);
});

it('lists recent chats from getUpdates with names and avatars', async () => {
  const original = globalThis.fetch;
  const service = new TelegramBotService({
    findOne: async () => ({ active: true, verifiedAt: new Date(), botTokenEncrypted: 'opaque' }),
  } as never, { count: async () => 0 } as never, { decrypt: () => 'TOKEN' } as never, {
    get: (key: string) => (key === 'telegram.apiBase' ? 'https://tg.test' : undefined),
  } as never);
  try {
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/getUpdates')) {
        return new Response(JSON.stringify({
          ok: true,
          result: [
            { update_id: 1, message: { date: 100, chat: { id: 10, type: 'private', first_name: 'Ada', last_name: 'Lovelace', username: 'ada' } } },
            { update_id: 2, message: { date: 300, chat: { id: -20, type: 'supergroup', title: 'SOC', photo: { small_file_id: 'f2' } } } },
            { update_id: 3, message: { date: 200, chat: { id: 10, type: 'private', first_name: 'Ada', last_name: 'Lovelace', username: 'ada' } } },
          ],
        }), { status: 200 });
      }
      if (url.includes('/getFile')) {
        return new Response(JSON.stringify({ ok: true, result: { file_path: 'photos/f2.jpg' } }), { status: 200 });
      }
      if (url.includes('/file/bot')) {
        return new Response(new Uint8Array([0xff, 0xd8, 0xff]), { status: 200 });
      }
      return new Response('{}', { status: 404 });
    }) as typeof fetch;

    const result = await service.listChats(4, 2);
    assert.equal(result.unavailable, false);
    assert.deepEqual(result.chats.map((chat) => chat.id), ['-20', '10']);
    assert.equal(result.chats[0].title, 'SOC');
    assert.match(result.chats[0].photo ?? '', /^data:image\/jpeg;base64,/);
    assert.equal(result.chats[1].title, 'Ada Lovelace');
    assert.equal(result.chats[1].photo, null);
    assert.equal(JSON.stringify(result).includes('TOKEN'), false);
  } finally {
    globalThis.fetch = original;
  }
});

it('reports known chats as unavailable when a webhook blocks getUpdates', async () => {
  const original = globalThis.fetch;
  const service = new TelegramBotService({
    findOne: async () => ({ active: true, verifiedAt: new Date(), botTokenEncrypted: 'opaque' }),
  } as never, { count: async () => 0 } as never, { decrypt: () => 'TOKEN' } as never, {
    get: (key: string) => (key === 'telegram.apiBase' ? 'https://tg.test' : undefined),
  } as never);
  try {
    globalThis.fetch = (async () => new Response(JSON.stringify({
      ok: false,
      description: "Conflict: can't use getUpdates method while webhook is active",
    }), { status: 409 })) as typeof fetch;
    const result = await service.listChats(4, 2);
    assert.equal(result.unavailable, true);
    assert.match(result.reason ?? '', /webhook/);
    assert.equal(result.chats.length, 0);
  } finally {
    globalThis.fetch = original;
  }
});

it('resolves chat names through getChat and keeps per-chat failures', async () => {
  const original = globalThis.fetch;
  const service = new TelegramBotService({
    findOne: async () => ({ active: true, verifiedAt: new Date(), botTokenEncrypted: 'opaque' }),
  } as never, { count: async () => 0 } as never, { decrypt: () => 'TOKEN' } as never, {
    get: (key: string) => (key === 'telegram.apiBase' ? 'https://tg.test' : undefined),
  } as never);
  try {
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/getFile')) {
        return new Response(JSON.stringify({ ok: true, result: { file_path: 'photos/file_1.jpg' } }), { status: 200 });
      }
      if (url.includes('/file/bot')) {
        return new Response(new Uint8Array([0xff, 0xd8, 0xff, 0xdb]), {
          status: 200,
          headers: { 'content-type': 'image/jpeg' },
        });
      }
      if (url.includes('chat_id=1')) {
        return new Response(JSON.stringify({
          ok: true,
          result: { type: 'supergroup', title: 'SOC group', photo: { small_file_id: 'f1' } },
        }), { status: 200 });
      }
      return new Response(JSON.stringify({ ok: false, description: 'Bad Request: chat not found' }), { status: 400 });
    }) as typeof fetch;
    const results = await service.resolveChats(4, 2, ['1', '2']);
    assert.equal(results[0].ok, true);
    assert.equal(results[0].title, 'SOC group');
    assert.match(results[0].photo ?? '', /^data:image\/jpeg;base64,/);
    assert.equal(results[1].ok, false);
    assert.match(results[1].error ?? '', /chat not found/);
    assert.equal(JSON.stringify(results).includes('TOKEN'), false);
  } finally {
    globalThis.fetch = original;
  }
});
