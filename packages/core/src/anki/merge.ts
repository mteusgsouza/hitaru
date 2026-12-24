import { isNew, type Card } from '../cards/Card';
import type { ReviewLog } from '../review/ReviewLog';
import type { SrsState } from '../review/SrsState';
import type { AnkiCard, AnkiReview } from './AnkiPackage';
import type { AnkiCardLink } from './links';
import type { AnkiCardProgress } from './ports';
import { logsFromAnki, unknownReviews } from './reviews';
import { ankiFromSrs, changedSince, isSuspended, srsFromAnki } from './schedule';

export interface LocalProgress {
  card: Card;
  logs: ReviewLog[];
  link: AnkiCardLink | null;
}

export interface MergedProgress {
  card: Card;
  /** Respostas que só existiam no Anki. */
  newLogs: ReviewLog[];
  /** O agendamento do Anki substituiu o do app. */
  adopted: boolean;
  ankiCard: AnkiCard;
  reviews: AnkiReview[];
}

const time = (srs: SrsState) => srs.lastReview?.getTime() ?? 0;

/**
 * Vale o agendamento de quem respondeu por último. Sem respostas novas no app, também valem as
 * mudanças feitas à mão no Anki (reagendar, suspender).
 */
function remoteWins({ card, link }: LocalProgress, remote: AnkiCard, srs: SrsState): boolean {
  if (isNew(card)) return srs.phase !== 'new' || (link !== null && remote.mod > link.card.mod);
  if (!link || changedSince(link.card, card.srs)) return time(srs) > time(card.srs);
  return remote.mod > link.card.mod;
}

/** Junta o progresso de um card nos dois lados. O histórico é sempre a união. */
export function mergeProgress(local: LocalProgress, remote: AnkiCardProgress, now: Date): MergedProgress {
  const { card, logs, link } = local;
  const known = link?.reviews ?? [];
  const incoming = unknownReviews(remote.reviews, known, logs);
  const remoteSrs = srsFromAnki(remote.card, remote.reviews, now);
  const adopted = remoteWins(local, remote.card, remoteSrs);
  return {
    card: adopted ? { ...card, srs: remoteSrs, suspended: isSuspended(remote.card) } : card,
    newLogs: logsFromAnki(incoming, card, logs.length === 0),
    adopted,
    ankiCard: adopted ? remote.card : (link?.card ?? ankiFromSrs(remote.card, card.srs)),
    reviews: [...known, ...unknownReviews(remote.reviews, known)],
  };
}
