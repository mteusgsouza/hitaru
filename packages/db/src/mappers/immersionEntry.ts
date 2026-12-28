import type { Comprehension, ImmersionEntry, ImmersionEntryId, ImmersionKind } from '@hitaru/core';

export interface ImmersionEntryRow {
  id: string;
  kind: string;
  title: string;
  episode: number | null;
  minutes: number;
  comprehension: string | null;
  joined_chat: number;
  consumed_at: number;
  created_at: number;
}

export function entryToRow(entry: ImmersionEntry): ImmersionEntryRow {
  return {
    id: entry.id,
    kind: entry.kind,
    title: entry.title,
    episode: entry.episode,
    minutes: entry.minutes,
    comprehension: entry.comprehension,
    joined_chat: Number(entry.joinedChat),
    consumed_at: entry.consumedAt.getTime(),
    created_at: entry.createdAt.getTime(),
  };
}

export function entryFromRow(row: ImmersionEntryRow): ImmersionEntry {
  return {
    id: row.id as ImmersionEntryId,
    kind: row.kind as ImmersionKind,
    title: row.title,
    episode: row.episode,
    minutes: row.minutes,
    comprehension: row.comprehension as Comprehension | null,
    joinedChat: row.joined_chat === 1,
    consumedAt: new Date(row.consumed_at),
    createdAt: new Date(row.created_at),
  };
}
