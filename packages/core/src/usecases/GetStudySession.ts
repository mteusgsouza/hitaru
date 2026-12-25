import { isNew, type Card, type CardTemplate } from '../cards/Card';
import type { CardRepository, NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import type { Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { ReviewLogRepository } from '../review/ReviewLog';
import type { StudySettings } from '../review/studySettings';
import type { Clock } from '../shared/clock';
import type { DeckId } from '../shared/ids';
import { shuffle } from '../shared/shuffle';
import { GetStudyQueue } from './GetStudyQueue';
import { GetStudySettings, type StudySettingsDeps } from './StudySettings';

export interface StudyItem {
  card: Card;
  note: Note;
  deckTitle: string;
}

export interface GetStudySessionDeps extends StudySettingsDeps {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  reviewLogs: ReviewLogRepository;
  clock: Clock;
  random?: () => number;
}

export interface StudySessionInput {
  /** Sem deck = todos os decks do dispositivo. */
  deckId?: DeckId;
  /** O modo é escolhido antes e fica fixo na sessão. */
  template: CardTemplate;
}

/**
 * Fila de uma sessão: revisões de todos os decks primeiro, embaralhadas, depois os novos (limites por deck).
 * Só o que nunca foi visto segue a ordem do deck.
 */
export class GetStudySession {
  private readonly queue: GetStudyQueue;

  constructor(private readonly deps: GetStudySessionDeps) {
    this.queue = new GetStudyQueue(deps);
  }

  async execute({ deckId, template }: StudySessionInput): Promise<StudyItem[]> {
    const decks = (await this.deps.decks.findAll()).filter((d) => !deckId || d.id === deckId);
    const settings = await new GetStudySettings(this.deps).execute();
    const perDeck = await Promise.all(decks.map((deck) => this.deckQueue(deck, settings, template)));
    return [...this.shuffled(perDeck.flatMap((q) => q.reviews)), ...perDeck.flatMap((q) => q.newCards)];
  }

  private async deckQueue(deck: Deck, settings: StudySettings, template: CardTemplate) {
    const { reviews, newCards } = await this.queue.execute([deck.id], { ...deck.limits, ...settings }, template);
    const notes = new Map((await this.deps.notes.findByDeck(deck.id)).map((n) => [n.id, n]));
    const toItems = (cards: Card[]) =>
      cards.flatMap((card): StudyItem[] => {
        const note = notes.get(card.noteId);
        return note ? [{ card, note, deckTitle: deck.title }] : [];
      });
    return { reviews: toItems(reviews), newCards: toItems(await this.newOrder(deck.id, newCards)) };
  }

  /** O que já foi estudado em outro modo vem antes e embaralhado: a ordem do deck entregaria a resposta. */
  private async newOrder(deckId: DeckId, newCards: Card[]): Promise<Card[]> {
    if (newCards.length < 2) return newCards;
    const studied = new Set((await this.deps.cards.findByDeck(deckId)).filter((c) => !isNew(c)).map((c) => c.noteId));
    const known = newCards.filter((c) => studied.has(c.noteId));
    return [...this.shuffled(known), ...newCards.filter((c) => !studied.has(c.noteId))];
  }

  private shuffled = <T>(items: T[]) => shuffle(items, this.deps.random ?? Math.random);
}
