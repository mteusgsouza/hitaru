import type { NoteRepository } from '../cards/CardRepository';
import { canEdit, type Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { CapturedPhrase } from '../immersion/CapturedPhrase';
import type { ImmersionEntry } from '../immersion/ImmersionEntry';
import type { ImmersionRepository, PhraseRepository } from '../immersion/repositories';
import { NotFoundError } from '../shared/errors';
import type { ImmersionEntryId, UserId } from '../shared/ids';

export interface EntryDetail {
  entry: ImmersionEntry;
  phrases: CapturedPhrase[];
  /** Decks que podem receber cards. */
  targets: Deck[];
  /** Deck que já tem frases deste registro, se houver. */
  linkedDeck: Deck | null;
}

export interface GetEntryDetailDeps {
  immersion: ImmersionRepository;
  phrases: PhraseRepository;
  decks: DeckRepository;
  notes: NoteRepository;
}

export class GetEntryDetail {
  constructor(private readonly deps: GetEntryDetailDeps) {}

  async execute(id: ImmersionEntryId, userId: UserId): Promise<EntryDetail> {
    const entry = await this.deps.immersion.findById(id);
    if (!entry) throw new NotFoundError('Registro', id);
    const phrases = await this.deps.phrases.findByEntry(id);
    const targets = (await this.deps.decks.findAll()).filter((d) => canEdit(d, userId));
    return { entry, phrases, targets, linkedDeck: await this.linked(phrases, targets) };
  }

  private async linked(phrases: CapturedPhrase[], decks: Deck[]): Promise<Deck | null> {
    const noteIds = new Set<string>(phrases.flatMap((p) => (p.noteId ? [p.noteId] : [])));
    if (noteIds.size === 0) return null;
    for (const deck of [...decks].reverse()) {
      const notes = await this.deps.notes.findByDeck(deck.id);
      if (notes.some((n) => noteIds.has(n.id))) return deck;
    }
    return null;
  }
}
