import { ankiDay, DomainError, type AnkiPackage } from '@hitaru/core';
import type { SqlDatabase } from '@hitaru/db';
import { unzipSync } from 'fflate';
import { decompress } from 'fzstd';
import type { OpenSqlite } from './engine';
import { ProtoMessage } from './protobuf';
import { cardFromRow, noteFromRow, reviewFromRow, type CardRow, type NoteRow, type ReviewRow } from './rows';
import { readSchema11 } from './schema11';
import { readSchema18 } from './schema18';
import { withoutUnicase } from './unicase';

/**
 * Do mais novo para o mais antigo: junto da coleção atual, o Anki põe outra só com
 * um aviso para quem usa versões velhas.
 */
const COLLECTIONS = ['collection.anki21b', 'collection.anki21', 'collection.anki2'] as const;

const invalid = () => new DomainError('invalid_package', 'Este arquivo não é um .apkg válido.');

function unzip(bytes: Uint8Array): Record<string, Uint8Array> {
  const wanted: string[] = [...COLLECTIONS, 'media'];
  try {
    // A mídia pode ter centenas de MB e não é usada: nem descompacta.
    return unzipSync(bytes, { filter: (file) => wanted.includes(file.name) });
  } catch {
    throw invalid();
  }
}

function countMedia(media: Uint8Array | undefined, compressed: boolean): number {
  if (!media || media.length === 0) return 0;
  try {
    if (compressed) return new ProtoMessage(decompress(media)).count(1);
    return Object.keys(JSON.parse(new TextDecoder().decode(media)) as object).length;
  } catch {
    return 0; // Só informativo: não impede a importação.
  }
}

/** Dia em que a coleção foi criada: os vencimentos são contados a partir dele. */
function firstDayOf(crt: number, creationOffset: number | null): number {
  if (creationOffset === null) return ankiDay(new Date(crt * 1000));
  return Math.floor((crt - creationOffset * 60 - 4 * 3600) / 86_400);
}

async function readCollection(db: SqlDatabase): Promise<Omit<AnkiPackage, 'mediaCount'>> {
  const tables = await db.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'");
  const modern = tables.some((t) => t.name === 'notetypes');
  const { creationOffset, ...info } = await (modern ? readSchema18(db) : readSchema11(db));
  const [col] = await db.all<{ crt: number }>('SELECT crt FROM col');
  const firstDay = firstDayOf(col?.crt ?? 0, creationOffset);
  return {
    ...info,
    notes: (await db.all<NoteRow>('SELECT * FROM notes')).map(noteFromRow),
    cards: (await db.all<CardRow>('SELECT * FROM cards')).map((row) => cardFromRow(row, firstDay)),
    reviews: (await db.all<ReviewRow>('SELECT * FROM revlog')).map(reviewFromRow),
  };
}

export async function readPackage(bytes: Uint8Array, open: OpenSqlite): Promise<AnkiPackage> {
  const files = unzip(bytes);
  const name = COLLECTIONS.find((n) => files[n]);
  if (!name) throw invalid();
  const compressed = name === 'collection.anki21b';
  try {
    const db = await open(compressed ? withoutUnicase(decompress(files[name]!)) : files[name]!);
    try {
      return { ...(await readCollection(db)), mediaCount: countMedia(files.media, compressed) };
    } finally {
      await db.close();
    }
  } catch (error) {
    console.warn('Falha ao ler a coleção do Anki:', error);
    throw invalid();
  }
}
