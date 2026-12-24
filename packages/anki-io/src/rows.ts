import { isDueInSeconds, type AnkiCard, type AnkiNote, type AnkiReview } from '@hitaru/core';
import { sha1 } from '@noble/hashes/legacy.js';

export interface NoteRow {
  id: number;
  guid: string;
  mid: number;
  mod: number;
  usn: number;
  tags: string;
  flds: string;
  sfld: string;
  csum: number;
  flags: number;
  data: string;
}

export interface CardRow {
  id: number;
  nid: number;
  did: number;
  ord: number;
  mod: number;
  usn: number;
  type: number;
  queue: number;
  due: number;
  ivl: number;
  factor: number;
  reps: number;
  lapses: number;
  left: number;
  odue: number;
  odid: number;
  flags: number;
  data: string;
}

export interface ReviewRow {
  id: number;
  cid: number;
  usn: number;
  ease: number;
  ivl: number;
  lastIvl: number;
  factor: number;
  time: number;
  type: number;
}

const FIELD_SEPARATOR = '\x1f';

/** Marca a linha como "ainda não enviada ao AnkiWeb". */
const UNSYNCED = -1;

export const noteFromRow = (row: NoteRow): AnkiNote => ({
  id: row.id,
  guid: String(row.guid),
  noteTypeId: row.mid,
  mod: row.mod,
  tags: row.tags.split(' ').filter(Boolean),
  fields: row.flds.split(FIELD_SEPARATOR),
});

const strip = (html: string) => html.replace(/<[^>]*>/g, '').replaceAll('&nbsp;', ' ').trim();

/** O Anki procura duplicatas por este resumo do primeiro campo. */
function checksum(text: string): number {
  const [a, b, c, d] = sha1(new TextEncoder().encode(text));
  return ((a! << 24) | (b! << 16) | (c! << 8) | d!) >>> 0;
}

export function noteToRow(note: AnkiNote, sortField: number): NoteRow {
  return {
    id: note.id,
    guid: note.guid,
    mid: note.noteTypeId,
    mod: note.mod,
    usn: UNSYNCED,
    tags: note.tags.length > 0 ? ` ${note.tags.join(' ')} ` : '',
    flds: note.fields.join(FIELD_SEPARATOR),
    sfld: strip(note.fields[sortField] ?? ''),
    csum: checksum(strip(note.fields[0] ?? '')),
    flags: 0,
    data: '',
  };
}

/** Só revisões e reaprendizados de um dia ou mais têm o vencimento em dias. */
const inDays = (type: number, due: number) => type !== 0 && !isDueInSeconds(due);

/** `firstDay` = dia em que a coleção foi criada. Cards em decks filtrados voltam para o deck de origem. */
export function cardFromRow(row: CardRow, firstDay: number): AnkiCard {
  const filtered = row.odid !== 0;
  const due = filtered && row.odue !== 0 ? row.odue : row.due;
  return {
    id: row.id,
    noteId: row.nid,
    deckId: filtered ? row.odid : row.did,
    ord: row.ord,
    mod: row.mod,
    type: row.type,
    queue: filtered && row.queue >= 0 ? naturalQueue(row.type, due) : row.queue,
    due: inDays(row.type, due) ? due + firstDay : due,
    ivl: row.ivl,
    factor: row.factor,
    reps: row.reps,
    lapses: row.lapses,
    left: row.left,
    flags: row.flags,
    data: row.data,
  };
}

function naturalQueue(type: number, due: number): number {
  if (type === 0 || type === 2) return type;
  return isDueInSeconds(due) ? 1 : 3;
}

export const cardToRow = ({ noteId, deckId, due, ...card }: AnkiCard, firstDay: number): CardRow => ({
  ...card,
  nid: noteId,
  did: deckId,
  usn: UNSYNCED,
  due: inDays(card.type, due) ? due - firstDay : due,
  odue: 0,
  odid: 0,
});

export const reviewFromRow = ({ id, cid, ease, ivl, lastIvl, factor, time, type }: ReviewRow): AnkiReview => ({
  id, cardId: cid, ease, ivl, lastIvl, factor, time, type,
});

export function reviewsToRows(reviews: AnkiReview[]): ReviewRow[] {
  const taken = new Set<number>();
  return reviews.map(({ id, cardId, ease, ivl, lastIvl, factor, time, type }) => {
    // O id é a chave da tabela: duas respostas no mesmo milissegundo ficam em seguida.
    while (taken.has(id)) id++;
    taken.add(id);
    return { id, cid: cardId, usn: UNSYNCED, ease, ivl, lastIvl, factor, time, type };
  });
}
