import { aNote, anOfficialDeck } from '@hitaru/core/testing';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { createSqliteRepositories } from './createRepositories';
import { migrate } from './migrate';
import { MIGRATIONS } from './migrations';
import { openNodeDatabase } from './testing/nodeDatabase';

let dir: string;
beforeEach(() => void (dir = mkdtempSync(join(tmpdir(), 'hitaru-db-'))));
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const userVersion = async (db: ReturnType<typeof openNodeDatabase>) =>
  (await db.all<{ user_version: number }>('PRAGMA user_version'))[0]?.user_version;

it('mantém os dados depois de fechar e reabrir o banco', async () => {
  const path = join(dir, 'hitaru.db');
  const deck = anOfficialDeck();

  const first = openNodeDatabase(path);
  const before = await createSqliteRepositories(first);
  await before.decks.save(deck);
  await before.notes.saveMany([aNote(deck.id, 1)]);
  first.close();

  const second = openNodeDatabase(path);
  const after = await createSqliteRepositories(second);
  expect(await after.decks.findAll()).toEqual([deck]);
  expect(await after.notes.findByDeck(deck.id)).toEqual([aNote(deck.id, 1)]);
  expect(await userVersion(second)).toBe(MIGRATIONS.length);
  second.close();
});

it('aplica só as migrações pendentes e desfaz a que falha', async () => {
  const db = openNodeDatabase();
  await migrate(db, ['CREATE TABLE a (x)']);
  await migrate(db, ['CREATE TABLE a (x)', 'CREATE TABLE b (x)']);
  expect(await userVersion(db)).toBe(2);

  const broken = ['CREATE TABLE a (x)', 'CREATE TABLE b (x)', 'CREATE TABLE c (x); SELECT nada'];
  await expect(migrate(db, broken)).rejects.toThrow();
  expect(await userVersion(db)).toBe(2);
  expect(await db.all("SELECT name FROM sqlite_master WHERE name = 'c'")).toEqual([]);
  db.close();
});

it('quem já tinha o schema 001 ganha o diário sem perder dados', async () => {
  const db = openNodeDatabase();
  await migrate(db, MIGRATIONS.slice(0, 1));
  await db.run("INSERT INTO training_plans VALUES ('p', 'Kanji', '[]', '[1]', '19:00', 20, NULL)", []);

  const repositories = await createSqliteRepositories(db);
  expect(await repositories.plans.findAll()).toHaveLength(1);
  expect(await repositories.immersion.findAll()).toEqual([]);
  db.close();
});

it('preferências salvas no schema 002 ganham os desafios ligados', async () => {
  const db = openNodeDatabase();
  await migrate(db, MIGRATIONS.slice(0, 2));
  await db.run("INSERT INTO immersion_settings VALUES ('local', 120, 'advanced')", []);

  const { settings } = await createSqliteRepositories(db);
  const expected = { weeklyGoalMinutes: 120, level: 'advanced', challengesEnabled: true, challengeCount: null };
  expect(await settings.load()).toEqual(expected);
  db.close();
});

it('quem já tinha o schema 003 ganha o perfil sem perder dados', async () => {
  const db = openNodeDatabase();
  await migrate(db, MIGRATIONS.slice(0, 3));
  await db.run("INSERT INTO immersion_settings VALUES ('local', 120, 'advanced', 1, NULL)", []);

  const { settings, goals, learner } = await createSqliteRepositories(db);
  expect((await settings.load())?.weeklyGoalMinutes).toBe(120);
  expect(await goals.findAll()).toEqual([]);
  expect(await learner.load()).toBeNull();
  db.close();
});

it('quem já tinha o schema 004 ganha os simulados sem perder dados', async () => {
  const db = openNodeDatabase();
  await migrate(db, MIGRATIONS.slice(0, 4));
  await db.run("INSERT INTO learner_profile VALUES ('local', 'n4', 0)", []);

  const { learner, exams } = await createSqliteRepositories(db);
  expect((await learner.load())?.declaredLevel).toBe('n4');
  expect(await exams.findByLevel('N5')).toEqual([]);
  db.close();
});

it('quem já tinha o schema 005 ganha a ligação com o Anki sem perder o histórico', async () => {
  const db = openNodeDatabase();
  await migrate(db, MIGRATIONS.slice(0, 5));
  await db.run("INSERT INTO review_logs VALUES ('c', 'd', 'good', 'recognition', 'new', 5, 900)", []);

  const { reviewLogs, anki } = await createSqliteRepositories(db);
  const [log] = await reviewLogs.listSince(new Date(0));
  expect(log).toMatchObject({ durationMs: 900, rating: 'good' });
  expect(log).not.toHaveProperty('intervalMs');
  expect(await anki.findCards(log!.deckId)).toEqual([]);
  db.close();
});
