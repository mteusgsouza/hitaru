import type { CardTemplate } from '../cards/Card';
import type { CardRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import { canEdit, type Deck } from '../decks/Deck';
import { createOriginalDeck } from '../decks/deckFactory';
import type { DeckRepository } from '../decks/DeckRepository';
import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import { IMMERSION_TAG } from '../catalog/publishable';
import type { CapturedPhrase } from '../immersion/CapturedPhrase';
import type { ImmersionRepository, PhraseRepository } from '../immersion/repositories';
import { templatesOf } from '../progress/DeckOverview';
import type { Clock } from '../shared/clock';
import { DomainError, ForbiddenError, NotFoundError } from '../shared/errors';
import type { CapturedPhraseId, DeckId, IdGenerator, ImmersionEntryId, NoteId, UserId } from '../shared/ids';
import type { UnitOfWork } from '../shared/UnitOfWork';
import { buildCards } from './buildCards';

export interface CreateDeckFromEntryInput {
  entryId: ImmersionEntryId;
  phraseIds: CapturedPhraseId[];
  userId: UserId;
  /** Deck existente do usuário; sem ele, cria um deck privado com o título da obra. */
  deckId?: DeckId;
}

export interface CreateDeckFromEntryDeps {
  immersion: ImmersionRepository;
  phrases: PhraseRepository;
  decks: DeckRepository;
  cards: CardRepository;
  handwriting: HandwritingLibrary;
  ids: IdGenerator;
  clock: Clock;
  unitOfWork: UnitOfWork;
}

const NEW_DECK_TEMPLATES: CardTemplate[] = ['recognition', 'recall'];

/** Transforma frases capturadas em cards, num deck privado. */
export class CreateDeckFromEntry {
  constructor(private readonly deps: CreateDeckFromEntryDeps) {}

  async execute(input: CreateDeckFromEntryInput): Promise<Deck> {
    const phrases = await this.selected(input);
    const target = input.deckId ? await this.existing(input.deckId, input.userId) : await this.fresh(input);
    const now = this.deps.clock.now();
    const deck = { ...target.deck, updatedAt: now };
    const notes = phrases.map((p) => this.noteOf(p, deck.id));
    const cards = buildCards(notes, target.templates, this.deps.handwriting, now);

    const linked = phrases.map((p, i) => ({ ...p, noteId: notes[i]?.id ?? null }));

    await this.deps.unitOfWork.run(async (tx) => {
      await tx.decks.save(deck);
      await tx.notes.saveMany(notes);
      await tx.cards.saveMany(cards);
      await tx.phrases.saveMany(linked);
    });
    return deck;
  }

  private async selected({ entryId, phraseIds }: CreateDeckFromEntryInput): Promise<CapturedPhrase[]> {
    const all = await this.deps.phrases.findByEntry(entryId);
    const picked = all.filter((p) => phraseIds.includes(p.id));
    if (picked.length === 0) throw new DomainError('no_phrases', 'Selecione pelo menos uma frase.');
    return picked;
  }

  private async existing(deckId: DeckId, userId: UserId) {
    const deck = await this.deps.decks.findById(deckId);
    if (!deck) throw new NotFoundError('Deck', deckId);
    if (!canEdit(deck, userId)) throw new ForbiddenError('Só dá para adicionar cards aos seus próprios decks.');
    const used = templatesOf(await this.deps.cards.findByDeck(deckId));
    // Um deck só de escrita ou de montar frases deixaria a frase capturada sem nenhum card.
    const basic = used.some((t) => NEW_DECK_TEMPLATES.includes(t));
    return { deck, templates: basic ? used : [...used, ...NEW_DECK_TEMPLATES] };
  }

  private async fresh({ entryId, userId }: CreateDeckFromEntryInput) {
    const entry = await this.deps.immersion.findById(entryId);
    if (!entry) throw new NotFoundError('Registro', entryId);
    const deck = createOriginalDeck({
      id: this.deps.ids.next() as DeckId,
      ownerId: userId,
      title: entry.title,
      description: 'Frases capturadas no diário.',
      category: 'vocabulary',
      tags: [IMMERSION_TAG],
      now: this.deps.clock.now(),
    });
    return { deck, templates: NEW_DECK_TEMPLATES };
  }

  private noteOf(phrase: CapturedPhrase, deckId: DeckId): Note {
    return {
      id: this.deps.ids.next() as NoteId,
      deckId,
      guid: this.deps.ids.next(),
      fields: { expression: phrase.text, reading: phrase.reading, meaning: phrase.meaning, extra: {} },
      tags: [IMMERSION_TAG],
    };
  }
}
