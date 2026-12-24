import { AddCatalogDeck, AnswerCard, SyncProgress, cardIdOf, type Account, type AuthGateway, type DeckId, type UserId } from '@hitaru/core';
import { aDeckPackage, makeTestContext, SequentialIds } from '@hitaru/core/testing';
import { createSqliteRepositories } from '@hitaru/db';
import { openNodeDatabase } from '@hitaru/db/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { SupabaseSync } from './SupabaseSync';
import { openPostgres } from './testing/postgres';

const ana = '00000000-0000-4000-8000-000000000001';
const bia = '00000000-0000-4000-8000-000000000002';
const pkg = aDeckPackage(3);
const deckId: DeckId = pkg.deck.id;
const settings = { weeklyGoalMinutes: 60, level: 'beginner', challengesEnabled: true, challengeCount: null } as const;

let server: Awaited<ReturnType<typeof openPostgres>>;
let devices = 0;

beforeAll(async () => {
  server = await openPostgres();
});
afterAll(() => server.db.close());
beforeEach(async () => {
  await server.db.exec('delete from auth.users');
  await server.addUser(ana);
  await server.addUser(bia);
});

/** Um aparelho com o SQLite do app, falando com o Postgres das migrações. */
async function aDevice(user = ana) {
  const db = openNodeDatabase();
  const repositories = await createSqliteRepositories(db);
  const account: Account = { id: user as UserId, email: 'x@exemplo.com' };
  const auth = { current: async () => account } as AuthGateway;
  const deps = {
    ...makeTestContext([pkg]),
    ...repositories,
    ids: new SequentialIds(`aparelho${++devices}`),
    cloud: { auth, social: null, sync: new SupabaseSync(server.clientOf(user)) },
  };
  return {
    ...deps,
    db,
    sync: new SyncProgress(deps),
    addDeck: () => new AddCatalogDeck(deps).execute(deckId),
    answer: (n: number) =>
      new AnswerCard(deps).execute({ cardId: cardIdOf(pkg.notes[n]!.id, 'recognition'), rating: 'good', durationMs: 900 }),
  };
}

describe('sync entre aparelhos', () => {
  it('deck, progresso e histórico chegam iguais ao outro aparelho', async () => {
    const phone = await aDevice();
    await phone.addDeck();
    await phone.answer(0);
    await phone.sync.execute();
    const laptop = await aDevice();
    await laptop.sync.execute();

    expect(await laptop.decks.findAll()).toEqual(await phone.decks.findAll());
    expect(await laptop.notes.findByDeck(deckId)).toEqual(await phone.notes.findByDeck(deckId));
    // Os já estudados chegam por último; os novos mantêm a ordem em que serão apresentados.
    const cardsOf = async ({ cards }: typeof phone) => new Map((await cards.findByDeck(deckId)).map((c) => [c.id, c]));
    expect(await cardsOf(laptop)).toEqual(await cardsOf(phone));
    expect(await laptop.cards.findNew([deckId], 10)).toEqual(await phone.cards.findNew([deckId], 10));
    expect(await laptop.reviewLogs.findByDeck(deckId)).toEqual(await phone.reviewLogs.findByDeck(deckId));
    expect((await laptop.syncStore.state()).pending).toBe(0);
  });

  it('o mesmo deck adicionado nos dois não duplica cards nem zera o estudado', async () => {
    const phone = await aDevice();
    await phone.addDeck();
    await phone.answer(0);
    await phone.sync.execute();
    const laptop = await aDevice();
    await laptop.sync.execute();
    // Terceiro aparelho, já na conta, adiciona o deck sem saber que ele existia.
    const tablet = await aDevice();
    await tablet.addDeck();
    await tablet.answer(1);
    await tablet.sync.execute();
    await phone.sync.execute();

    for (const device of [phone, tablet]) {
      const cards = await device.cards.findByDeck(deckId);
      expect(cards).toHaveLength(pkg.notes.length * pkg.templates.length);
      expect(cards.filter((c) => c.srs.reps > 0)).toHaveLength(2);
      expect(await device.reviewLogs.findByDeck(deckId)).toHaveLength(2);
    }
  });

  it('entrar num aparelho novo não troca as preferências da conta pelas do onboarding', async () => {
    const phone = await aDevice();
    await phone.settings.save({ ...settings, weeklyGoalMinutes: 300 });
    await phone.sync.execute();
    const laptop = await aDevice();
    await laptop.settings.save(settings);
    await laptop.sync.execute();
    expect((await laptop.settings.load())?.weeklyGoalMinutes).toBe(300);
    await phone.sync.execute();
    expect((await phone.settings.load())?.weeklyGoalMinutes).toBe(300);
  });

  it('depois de ligado, a edição mais recente vale, e apagar também chega', async () => {
    const [phone, laptop] = [await aDevice(), await aDevice()];
    await phone.sync.execute();
    await laptop.sync.execute();
    await phone.goals.replaceAll([{ kind: 'writtenKanji', target: 100 }, { kind: 'interest', interest: 'anime' }]);
    await phone.sync.execute();
    await laptop.sync.execute();
    await laptop.goals.replaceAll([{ kind: 'writtenKanji', target: 200 }]);
    await laptop.sync.execute();
    await phone.sync.execute();
    expect(await phone.goals.findAll()).toEqual([{ kind: 'writtenKanji', target: 200 }]);
  });

  it('relógio adiantado não vence para sempre', async () => {
    const [phone, laptop] = [await aDevice(), await aDevice()];
    await phone.sync.execute();
    await laptop.sync.execute();
    await phone.settings.save(settings);
    await phone.db.run('UPDATE sync_changes SET changed_at = changed_at + 86400000', []);
    await phone.sync.execute();
    await laptop.sync.execute();
    await laptop.settings.save({ ...settings, weeklyGoalMinutes: 90 });
    await laptop.sync.execute();
    await phone.sync.execute();
    expect((await phone.settings.load())?.weeklyGoalMinutes).toBe(90);
  });
});

describe('proteção dos dados', () => {
  const read = 'select * from public.sync_rows';

  it('cada conta só vê o que é seu', async () => {
    const phone = await aDevice();
    await phone.addDeck();
    await phone.sync.execute();
    const other = await aDevice(bia);
    expect(await other.sync.execute()).toEqual({ sent: 0, received: 0 });
    expect(await server.as(bia, read)).toEqual([]);
    expect(await server.as(ana, read)).not.toEqual([]);
  });

  it('sem login não lê nem envia, e com login só se escreve pela função', async () => {
    await expect(server.as(null, read)).rejects.toThrow(/permission denied/);
    await expect(server.as(null, `select public.push_changes('d', '[]')`)).rejects.toThrow(/permission denied/);
    await expect(server.as(null, `select public.pull_changes('d', 0, 10)`)).rejects.toThrow(/permission denied/);
    await expect(server.as(ana, `delete from public.sync_rows`)).rejects.toThrow(/permission denied/);
    await expect(server.as(ana, `select * from public.sync_heads`)).rejects.toThrow(/permission denied/);
  });

  it('apagar a conta apaga os dados dela, e só os dela', async () => {
    const phone = await aDevice();
    await phone.addDeck();
    await phone.sync.execute();
    await expect(server.as(null, 'select public.delete_my_account()')).rejects.toThrow(/permission denied/);
    await server.as(ana, 'select public.delete_my_account()');
    expect((await server.db.query('select id from auth.users')).rows).toEqual([{ id: bia }]);
    expect((await server.db.query(read)).rows).toEqual([]);
  });
});
