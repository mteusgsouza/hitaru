import type { AnkiLinkRepository } from '../anki/links';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { DeckRepository } from '../decks/DeckRepository';
import type { ImmersionRepository, ImmersionSettingsRepository, PhraseRepository } from '../immersion/repositories';
import type { GoalRepository, LearnerProfileRepository } from '../profile/repositories';
import type { ReviewLogRepository } from '../review/ReviewLog';

/** Repositórios que gravam dentro de uma unidade de trabalho. */
export interface TransactionalRepositories {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  reviewLogs: ReviewLogRepository;
  immersion: ImmersionRepository;
  phrases: PhraseRepository;
  settings: ImmersionSettingsRepository;
  goals: GoalRepository;
  learner: LearnerProfileRepository;
  anki: AnkiLinkRepository;
}

/**
 * Grava tudo ou nada: se `work` falhar, nenhuma escrita dele permanece.
 *
 * Dentro de `work`, use só os repositórios recebidos: os de fora esperam a unidade terminar
 * (usá-los ali trava), e `run` não pode ser aninhado. Deixe rede e outras esperas fora.
 */
export interface UnitOfWork {
  run<T>(work: (repositories: TransactionalRepositories) => Promise<T>): Promise<T>;
}
