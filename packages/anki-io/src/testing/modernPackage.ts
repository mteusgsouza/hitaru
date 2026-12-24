import { ankiDay, dateOfAnkiDay } from '@hitaru/core';
import { ANKI_NOW } from '@hitaru/core/testing';
import { zstdCompressSync } from 'node:zlib';
import { strToU8, zipSync } from 'fflate';
import { openNodeSqlite } from './nodeSqlite';

type Field = [number, number | string | Uint8Array];

const varint = (n: number): number[] => (n < 128 ? [n] : [(n % 128) | 128, ...varint(Math.floor(n / 128))]);

/** Codifica uma mensagem protobuf de números e textos. */
export function proto(...fields: Field[]): Uint8Array {
  return Uint8Array.from(
    fields.flatMap(([field, value]) => {
      if (typeof value === 'number') return [...varint(field * 8), ...varint(value)];
      const bytes = typeof value === 'string' ? strToU8(value) : value;
      return [...varint(field * 8 + 2), ...varint(bytes.length), ...bytes];
    }),
  );
}

const hex = (bytes: Uint8Array) => `x'${Buffer.from(bytes).toString('hex')}'`;

export const CREATED = dateOfAnkiDay(ankiDay(ANKI_NOW) - 100);

const SCHEMA_18 = `
CREATE TABLE col (id integer PRIMARY KEY, crt integer, mod integer, scm integer, ver integer, dty integer, usn integer,
  ls integer, conf text, models text, decks text, dconf text, tags text);
CREATE TABLE notes (id integer PRIMARY KEY, guid text, mid integer, mod integer, usn integer, tags text, flds text,
  sfld integer, csum integer, flags integer, data text);
CREATE TABLE cards (id integer PRIMARY KEY, nid integer, did integer, ord integer, mod integer, usn integer, type integer,
  queue integer, due integer, ivl integer, factor integer, reps integer, lapses integer, left integer, odue integer,
  odid integer, flags integer, data text);
CREATE TABLE revlog (id integer PRIMARY KEY, cid integer, usn integer, ease integer, ivl integer, lastIvl integer,
  factor integer, time integer, type integer);
CREATE TABLE notetypes (id integer NOT NULL PRIMARY KEY, name text NOT NULL, mtime_secs integer, usn integer, config blob);
CREATE TABLE fields (ntid integer NOT NULL, ord integer NOT NULL, name text NOT NULL, config blob, PRIMARY KEY (ntid, ord)) without rowid;
CREATE TABLE templates (ntid integer NOT NULL, ord integer NOT NULL, name text NOT NULL, mtime_secs integer, usn integer,
  config blob, PRIMARY KEY (ntid, ord)) without rowid;
CREATE TABLE decks (id integer PRIMARY KEY NOT NULL, name text NOT NULL, mtime_secs integer, usn integer, common blob, kind blob);
CREATE TABLE config (KEY text NOT NULL PRIMARY KEY, usn integer, mtime_secs integer, val blob) without rowid;
CREATE UNIQUE INDEX idx_decks_name ON decks (name);
CREATE UNIQUE INDEX idx_notetypes_name ON notetypes (name);
`;

const ROWS = `
INSERT INTO col VALUES (1, ${CREATED.getTime() / 1000}, 0, 0, 18, 0, 0, 0, '', '', '', '', '');
INSERT INTO config VALUES ('creationOffset', 0, 0, ${hex(strToU8(String(CREATED.getTimezoneOffset())))});
INSERT INTO decks VALUES (1, 'Default', 0, 0, x'', x''), (77, 'Core' || char(31) || 'Parte 1', 0, 0, x'', x'');
INSERT INTO notetypes VALUES (55, 'Core', 123, 0, ${hex(proto([1, 0], [2, 1], [3, '.card{color:red}']))});
INSERT INTO fields VALUES (55, 0, 'Word', ${hex(proto([3, 'Noto Sans'], [4, 32]))}), (55, 1, 'Meaning', ${hex(proto([2, 1]))});
INSERT INTO templates VALUES (55, 0, 'Card 1', 0, 0, ${hex(proto([1, '{{Word}}'], [2, '{{FrontSide}}<hr>{{Meaning}}']))});
INSERT INTO notes VALUES (900, 'k%Q1', 55, 456, -1, ' a b ', '猫' || char(31) || 'gato', '猫', 1, 0, '');
INSERT INTO cards VALUES
  (901, 900, 77, 0, 456, -1, 2, 2, 103, 9, 2500, 5, 0, 0, 0, 0, 0, '{"s":9.5,"d":4}');
INSERT INTO revlog VALUES (${ANKI_NOW.getTime() - 86_400_000 * 6}, 901, -1, 3, 9, 4, 2500, 4000, 1);
`;

/** A collation que só existe no Anki: entra no schema depois dos dados, senão nem dá para gravar. */
const UNICASE = `
PRAGMA writable_schema = ON;
UPDATE sqlite_master SET sql = replace(sql, 'name text NOT NULL', 'name text NOT NULL COLLATE unicase')
  WHERE type = 'table' AND name IN ('notetypes', 'fields', 'templates', 'decks');
PRAGMA writable_schema = OFF;
`;

/** Um `.apkg` como o Anki atual exporta: `anki21b` com zstd, mais a coleção-aviso para versões velhas. */
export async function modernPackage(): Promise<Uint8Array> {
  const db = await openNodeSqlite();
  await db.exec(SCHEMA_18 + ROWS + UNICASE);
  const collection = await db.serialize();
  await db.close();
  const media = proto([1, proto([1, 'a.mp3'], [2, 10])], [1, proto([1, 'b.jpg'], [2, 20])]);
  return zipSync({
    meta: proto([1, 3]),
    'collection.anki2': strToU8('aviso para versões antigas'),
    'collection.anki21b': new Uint8Array(zstdCompressSync(collection)),
    media: new Uint8Array(zstdCompressSync(media)),
    0: strToU8('mp3'),
    1: strToU8('jpg'),
  });
}
