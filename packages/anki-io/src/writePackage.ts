import { ankiDay, dateOfAnkiDay, isDueInSeconds, type AnkiPackage } from '@hitaru/core';
import { insert } from '@hitaru/db';
import { strToU8, zipSync } from 'fflate';
import { configJson, decksJson, modelsJson, optionsJson, SCHEMA_11 } from './collectionJson';
import type { OpenSqlite, SqliteFile } from './engine';
import { cardToRow, noteToRow, reviewsToRows } from './rows';

/** `PackageMetadata { version: LEGACY_2 }`: coleção em `collection.anki21`, sem zstd. */
const META = new Uint8Array([0x08, 0x02]);
const BATCH = 2000;

async function insertAll<Row extends object>(db: SqliteFile, table: string, rows: Row[]): Promise<void> {
  for (let i = 0; i < rows.length; i += BATCH) await insert(db, table, rows.slice(i, i + BATCH));
}

/** A coleção "nasce" antes do primeiro vencimento, para nenhum ficar negativo. */
function firstDayFor({ cards }: AnkiPackage, now: Date): number {
  return cards.reduce((day, c) => (c.type === 0 || isDueInSeconds(c.due) ? day : Math.min(day, c.due)), ankiDay(now));
}

async function fill(db: SqliteFile, pkg: AnkiPackage, now: Date): Promise<void> {
  const seconds = Math.floor(now.getTime() / 1000);
  const firstDay = firstDayFor(pkg, now);
  const created = dateOfAnkiDay(firstDay);
  const sortFields = new Map(pkg.noteTypes.map((t) => [t.id, Number(t.source?.sortf ?? 0)]));

  await db.exec(SCHEMA_11);
  await insertAll(db, 'col', [
    {
      id: 1,
      crt: created.getTime() / 1000,
      mod: now.getTime(),
      scm: now.getTime(),
      ver: 11,
      dty: 0,
      usn: 0,
      ls: 0,
      conf: configJson(created.getTimezoneOffset()),
      models: modelsJson(pkg.noteTypes, seconds),
      decks: decksJson(pkg.decks, seconds),
      dconf: optionsJson,
      tags: '{}',
    },
  ]);
  await insertAll(db, 'notes', pkg.notes.map((n) => noteToRow(n, sortFields.get(n.noteTypeId) ?? 0)));
  await insertAll(db, 'cards', pkg.cards.map((c) => cardToRow(c, firstDay)));
  await insertAll(db, 'revlog', reviewsToRows(pkg.reviews));
}

export async function writePackage(pkg: AnkiPackage, open: OpenSqlite, now: Date): Promise<Uint8Array> {
  const db = await open();
  try {
    await fill(db, pkg, now);
    return zipSync({ meta: META, 'collection.anki21': await db.serialize(), media: strToU8('{}') });
  } finally {
    await db.close();
  }
}
