import type { ImmersionEntryId } from '../shared/ids';

export type ImmersionKind = 'anime' | 'series' | 'video' | 'live' | 'manga' | 'audio' | 'book';

/** Vídeos avulsos e lives não têm número de episódio nem de capítulo. */
export const hasEpisodes = (kind: ImmersionKind): boolean => kind !== 'video' && kind !== 'live';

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
  /** Leu e escreveu no chat, além de assistir. Só numa live. */
  joinedChat: boolean;
  consumedAt: Date;
  createdAt: Date;
}
