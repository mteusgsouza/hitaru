import type { TransactionalRepositories, UnitOfWork } from '../shared/UnitOfWork';
import { InMemoryAnkiLinkRepository } from './inMemoryAnki';
import { InMemoryImmersionRepository, InMemoryImmersionSettingsRepository, InMemoryPhraseRepository } from './inMemoryImmersion';
import { InMemoryGoalRepository, InMemoryLearnerProfileRepository } from './inMemoryProfile';
import {
  InMemoryCardRepository,
  InMemoryDeckRepository,
  InMemoryNoteRepository,
  InMemoryReviewLogRepository,
} from './inMemoryRepositories';
import type { Store } from './Store';

export interface InMemoryTransactionalRepositories {
  decks: InMemoryDeckRepository;
  notes: InMemoryNoteRepository;
  cards: InMemoryCardRepository;
  reviewLogs: InMemoryReviewLogRepository;
  immersion: InMemoryImmersionRepository;
  phrases: InMemoryPhraseRepository;
  settings: InMemoryImmersionSettingsRepository;
  goals: InMemoryGoalRepository;
  learner: InMemoryLearnerProfileRepository;
  anki: InMemoryAnkiLinkRepository;
}

/** Cópia de um repositório: devolve a cópia e o que aplica as mudanças dela no original. */
function fork<T extends { id: string }, S extends Store<T>>(real: Store<T>, copy: S) {
  const base = new Map(real.items);
  base.forEach((item, id) => copy.items.set(id, item));
  return { copy, commit: () => real.apply(base, copy.items) };
}

function forkLogs(real: InMemoryReviewLogRepository) {
  const copy = new InMemoryReviewLogRepository();
  copy.logs.push(...real.logs);
  const start = copy.logs.length;
  return { copy, commit: () => void real.logs.push(...copy.logs.slice(start)) };
}

function forkLinks(real: InMemoryAnkiLinkRepository) {
  const copy = new InMemoryAnkiLinkRepository();
  const parts = [
    fork(real.sources, copy.sources),
    fork(real.notes, copy.notes),
    fork(real.cards, copy.cards),
  ];
  return { copy, commit: () => parts.forEach((p) => p.commit()) };
}

/** Repositório de um campo só: aplica apenas se a unidade o trocou. */
function forkValue<R extends object, K extends keyof R>(real: R, copy: R, key: K) {
  const base = real[key];
  copy[key] = base;
  return { copy, commit: () => void (copy[key] !== base && (real[key] = copy[key])) };
}

/** Os de um campo só. */
function forkProfile(real: InMemoryTransactionalRepositories) {
  return [
    forkValue(real.settings, new InMemoryImmersionSettingsRepository(), 'settings'),
    forkValue(real.goals, new InMemoryGoalRepository(), 'items'),
    forkValue(real.learner, new InMemoryLearnerProfileRepository(), 'profile'),
  ] as const;
}

/**
 * Escreve em cópias e só aplica no fim: uma falha não deixa rastro, e o que foi gravado
 * por fora nesse meio tempo não se perde. As unidades rodam uma de cada vez.
 */
export class InMemoryUnitOfWork implements UnitOfWork {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly real: InMemoryTransactionalRepositories) {}

  run<T>(work: (repositories: TransactionalRepositories) => Promise<T>): Promise<T> {
    const result = this.queue.then(() => this.attempt(work));
    this.queue = result.catch(() => undefined);
    return result;
  }

  private async attempt<T>(work: (repositories: TransactionalRepositories) => Promise<T>): Promise<T> {
    const decks = fork(this.real.decks, new InMemoryDeckRepository());
    const notes = fork(this.real.notes, new InMemoryNoteRepository());
    const cards = fork(this.real.cards, new InMemoryCardRepository());
    const reviewLogs = forkLogs(this.real.reviewLogs);
    const immersion = fork(this.real.immersion, new InMemoryImmersionRepository());
    const phrases = fork(this.real.phrases, new InMemoryPhraseRepository());

    const anki = forkLinks(this.real.anki);
    const [settings, goals, learner] = forkProfile(this.real);

    const value = await work({
      decks: decks.copy,
      notes: notes.copy,
      cards: cards.copy,
      reviewLogs: reviewLogs.copy,
      immersion: immersion.copy,
      phrases: phrases.copy,
      settings: settings.copy,
      goals: goals.copy,
      learner: learner.copy,
      anki: anki.copy,
    });
    [decks, notes, cards, reviewLogs, immersion, phrases, settings, goals, learner, anki].forEach((f) => f.commit());
    return value;
  }
}
