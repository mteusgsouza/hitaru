import { addDays, wholeNumber, type Comprehension, type ImmersionEntry, type ImmersionKind, type LogImmersionInput } from '@hitaru/core';

export type DayChoice = 'today' | 'yesterday' | 'keep';

export interface EntryDraft {
  kind: ImmersionKind;
  title: string;
  episode: string;
  minutes: string;
  comprehension: Comprehension | null;
  joinedChat: boolean;
  day: DayChoice;
}

export const emptyDraft: EntryDraft = {
  kind: 'anime',
  title: '',
  episode: '',
  minutes: '',
  comprehension: null,
  joinedChat: false,
  day: 'today',
};

export function draftOf(entry: ImmersionEntry): EntryDraft {
  const { kind, title, episode, minutes, comprehension, joinedChat } = entry;
  return {
    kind,
    title,
    comprehension,
    joinedChat,
    episode: episode === null ? '' : String(episode),
    minutes: String(minutes),
    day: 'keep',
  };
}

/** Texto vazio ou inválido vira um número que o caso de uso recusa com mensagem. */
export function toInput(draft: EntryDraft, now: Date): LogImmersionInput {
  const { day, episode, minutes, ...rest } = draft;
  const consumedAt = day === 'keep' ? undefined : day === 'today' ? now : addDays(now, -1);
  return {
    ...rest,
    consumedAt,
    episode: episode.trim() ? wholeNumber(episode) : null,
    minutes: wholeNumber(minutes),
  };
}
