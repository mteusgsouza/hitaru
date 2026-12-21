import type { ImmersionEntryId } from '../shared/ids';

export type ImmersionKind = 'anime' | 'series' | 'manga' | 'audio' | 'book';

/** Quanto a pessoa entendeu: quase tudo, uma parte ou pouco. */
export type Comprehension = 'most' | 'some' | 'little';

/** Um registro do diário. O título é texto livre: nada da obra é armazenado. */
export interface ImmersionEntry {
  id: ImmersionEntryId;
  kind: ImmersionKind;
  title: string;
  /** Episódio ou capítulo; null quando não se aplica. */
  episode: number | null;
  minutes: number;
  comprehension: Comprehension | null;
  consumedAt: Date;
  createdAt: Date;
}
