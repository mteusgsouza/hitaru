import type { DeckId, ImmersionEntry, ImmersionEntryId, MockExamId, UserId } from '@hitaru/core';
import { aNote, anOfficialDeck } from '@hitaru/core/testing';
import { expect, it } from 'vitest';
import { createSqliteRepositories } from './createRepositories';
import { migrate } from './migrate';
import { MIGRATIONS } from './migrations';
import { SYNCED_TABLES } from './syncedTables';
import { openNodeDatabase } from './testing/nodeDatabase';

const deck = anOfficialDeck();
const user = 'ana' as UserId;

async function open() {
  const db = openNodeDatabase();
  return { db, ...(await createSqliteRepositories(db)) };
}

it('quem já tinha o schema 006 não perde nada e envia tudo ao entrar', async () => {
  const db = openNodeDatabase();
  await migrate(db, MIGRATIONS.slice(0, 6));
  const card = (id: string, deckId: string) =>
    db.run(`INSERT INTO cards VALUES (?, 'n1', ?, 'recall', 'review', 5, 1, 1, 1, 0, 1, 0, 4, 0)`, [id, deckId]);
  await db.run(`INSERT INTO decks VALUES ('oficial', NULL, 'N5', '', 'kana', '[]', 'public', 'official', NULL, NULL, 1, 10, 'deck', 100, 0, 0)`, []);
  await db.run(`INSERT INTO decks VALUES ('meu', 'local', 'Meu', '', 'kana', '[]', 'private', 'original', NULL, NULL, 1, 10, 'deck', 100, 0, 0)`, []);
  await card('aleatorio-1', 'oficial');
  await card('aleatorio-2', 'meu');
  for (const id of ['aleatorio-1', 'aleatorio-2']) {
    await db.run(`INSERT INTO review_logs VALUES (?, 'oficial', 'good', 'recall', 'new', 5, 900, NULL)`, [id]);
  }

  const { cards, reviewLogs, syncStore } = await createSqliteRepositories(db);
  // O card do catálogo ganha o id que os outros aparelhos também usam, e o histórico o acompanha.
  expect((await cards.findByDeck('oficial' as DeckId)).map((c) => c.id)).toEqual(['n1:recall']);
  expect((await cards.findByDeck('meu' as DeckId)).map((c) => c.id)).toEqual(['aleatorio-2']);
  expect((await reviewLogs.listSince(new Date(0))).map((l) => l.cardId)).toEqual(['n1:recall', 'aleatorio-2']);
  expect(await syncStore.pending(10)).toHaveLength(6);
});

it('toda tabela do usuário é registrada quando muda', async () => {
  const { db } = await open();
  const triggers = await db.all<{ name: string }>(`SELECT name FROM sqlite_master WHERE type = 'trigger'`);
  const names = triggers.map((t) => t.name);
  for (const table of SYNCED_TABLES) {
    expect(names).toContain(`${table}_sync_update`);
    expect(names).toContain(`${table}_sync_delete`);
  }
  const tables = await db.all<{ name: string }>(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sync_%' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'device_%'`);
  expect(tables.map((t) => t.name).sort()).toEqual([...SYNCED_TABLES].sort());
});

it('o que chega de outro aparelho não é reenviado, e colunas desconhecidas são ignoradas', async () => {
  const { decks, notes, syncStore } = await open();
  await notes.saveMany([aNote(deck.id, 1)]);
  const [change] = await syncStore.pending(10);
  const other = await open();
  await other.syncStore.link(user, 'aparelho');
  await other.syncStore.apply([{ ...change!, data: { ...change!.data, coluna_futura: 1 } }], 7);

  expect(await other.notes.findByDeck(deck.id)).toEqual([aNote(deck.id, 1)]);
  expect(await other.syncStore.state()).toMatchObject({ pending: 0, cursor: 7, accountId: user });
  await other.decks.save(deck);
  expect((await other.syncStore.state()).pending).toBe(1);
  expect(await decks.findAll()).toEqual([]);
});

it('uma mudança que não pode ser gravada desfaz o lote e volta a registrar edições', async () => {
  const { decks, syncStore } = await open();
  await expect(syncStore.apply([{ table: 'decks', id: 'x', changedAt: 1, data: { id: 'x' } }], 9)).rejects.toThrow();
  expect((await syncStore.state()).cursor).toBe(0);
  await decks.save(deck);
  expect((await syncStore.state()).pending).toBe(1);
});

it('uma edição daqui ainda não enviada resiste a uma versão mais antiga', async () => {
  const { goals, syncStore } = await open();
  await goals.replaceAll([{ kind: 'writtenKanji', target: 200 }]);
  const [mine] = await syncStore.pending(1);
  await syncStore.apply([{ ...mine!, changedAt: 1, data: { ...mine!.data, target_count: 50 } }], 1);
  expect(await goals.findAll()).toEqual([{ kind: 'writtenKanji', target: 200 }]);
  expect((await syncStore.state()).pending).toBe(1);
});

it('trocar de conta tira os dados do aparelho e guarda à parte só o que faltava enviar', async () => {
  const { decks, notes, reviewLogs, syncStore } = await open();
  await decks.save(deck);
  await syncStore.link(user, 'aparelho');
  await syncStore.confirm(await syncStore.pending(10));
  // Mais de um lote, com uma linha apagada no meio.
  await notes.saveMany(Array.from({ length: 501 }, (_, i) => aNote(deck.id, i)));
  await decks.delete(deck.id);
  const waiting = await syncStore.pending(1000);
  expect(waiting.some((c) => c.table === 'decks' && c.data === null)).toBe(true);
  await syncStore.finish(new Date(5));

  await syncStore.shelve();
  expect(await decks.findAll()).toEqual([]);
  expect(await reviewLogs.listSince(new Date(0))).toEqual([]);
  expect(await syncStore.state()).toEqual({ accountId: null, deviceId: null, cursor: 0, lastSyncedAt: null, pending: 0 });

  expect(await syncStore.shelved('bia' as UserId, 1000)).toBeNull();
  const shelf = await syncStore.shelved(user, 1000);
  const content = (changes: typeof waiting) => changes.map(({ table, id, changedAt, data }) => ({ table, id, changedAt, data }));
  expect(shelf?.deviceId).toBe('aparelho');
  expect(content(shelf!.changes)).toEqual(content(waiting));

  await syncStore.unshelve((await syncStore.shelved(user, 500))!.changes);
  expect((await syncStore.shelved(user, 1000))?.changes).toHaveLength(waiting.length - 500);
});

it('esquecer a conta guarda os dados e os deixa prontos para outra', async () => {
  const { decks, notes, syncStore } = await open();
  await decks.save(deck);
  await notes.saveMany([aNote(deck.id, 1)]);
  await syncStore.link(user, 'aparelho');
  await syncStore.confirm(await syncStore.pending(10));
  await syncStore.unlink();
  expect(await decks.findAll()).toEqual([deck]);
  expect(await syncStore.state()).toEqual({ accountId: null, deviceId: null, cursor: 0, lastSyncedAt: null, pending: 2 });
});

it('a duração do simulado chega ao outro aparelho, e quem já sincronizava a recebe de novo', async () => {
  const exam = { id: 's1' as MockExamId, level: 'N5' as const, takenAt: new Date(5), durationMs: 90_000, scores: [] };
  const phone = await open();
  await phone.exams.save(exam);
  const [sent] = await phone.syncStore.pending(10);

  // Um aparelho com o schema 008 recebeu a linha sem a coluna nova e avançou o cursor.
  const db = openNodeDatabase();
  await migrate(db, MIGRATIONS.slice(0, 8));
  await db.run(`INSERT INTO mock_exams VALUES ('s1', 'N5', 5, '[]')`, []);
  await db.run('UPDATE sync_state SET cursor = 7', []);
  const desktop = await createSqliteRepositories(db);
  expect(await desktop.exams.findAll()).toEqual([{ ...exam, durationMs: null }]);
  expect((await desktop.syncStore.state()).cursor).toBe(0);

  await db.run('DELETE FROM sync_changes', []);
  await desktop.syncStore.apply([sent!], 8);
  expect(await desktop.exams.findAll()).toEqual([exam]);
});

it('o limite de cards novos chega ao outro aparelho, mesmo que ele já tivesse passado por ele', async () => {
  const phone = await open();
  await phone.studySettings.save({ newPerDay: 20 });
  const [sent] = await phone.syncStore.pending(10);
  expect(sent).toMatchObject({ table: 'study_settings', data: { new_per_day: 20 } });

  // Um aparelho com o schema 010 ignorou a tabela e avançou o cursor.
  const db = openNodeDatabase();
  await migrate(db, MIGRATIONS.slice(0, 10));
  await db.run('UPDATE sync_state SET cursor = 7', []);
  const desktop = await createSqliteRepositories(db);
  expect(await desktop.studySettings.load()).toBeNull();
  expect((await desktop.syncStore.state()).cursor).toBe(0);

  await desktop.syncStore.apply([sent!], 8);
  expect(await desktop.studySettings.load()).toEqual({ newPerDay: 20 });
  expect((await desktop.syncStore.state()).pending).toBe(0);
});

it('o chat da live chega ao outro aparelho, e os registros antigos continuam lá', async () => {
  const at = new Date(5);
  const entry: ImmersionEntry = {
    id: 'e1' as ImmersionEntryId, kind: 'live', title: 'Canal', episode: null, minutes: 60,
    comprehension: null, joinedChat: true, consumedAt: at, createdAt: at,
  };
  const phone = await open();
  await phone.immersion.save(entry);
  const [sent] = await phone.syncStore.pending(10);

  // Um aparelho com o schema 011 recebeu a linha sem a coluna nova e avançou o cursor.
  const db = openNodeDatabase();
  await migrate(db, MIGRATIONS.slice(0, 11));
  await db.run(`INSERT INTO immersion_entries VALUES ('e1', 'live', 'Canal', NULL, 60, NULL, 5, 5)`, []);
  await db.run('UPDATE sync_state SET cursor = 7', []);
  const desktop = await createSqliteRepositories(db);
  expect(await desktop.immersion.findAll()).toEqual([{ ...entry, joinedChat: false }]);
  expect((await desktop.syncStore.state()).cursor).toBe(0);

  await db.run('DELETE FROM sync_changes', []);
  await desktop.syncStore.apply([sent!], 8);
  expect(await desktop.immersion.findAll()).toEqual([entry]);
});
