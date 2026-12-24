import type { CardTemplate } from '../cards/Card';
import { canEdit, type Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import { ForbiddenError, NotFoundError } from '../shared/errors';
import type { DeckId, UserId } from '../shared/ids';

/** O deck, se for do usuário: só nesses dá para mexer no conteúdo. */
export async function findOwnDeck(decks: DeckRepository, deckId: DeckId, userId: UserId): Promise<Deck> {
  const deck = await decks.findById(deckId);
  if (!deck) throw new NotFoundError('Deck', deckId);
  if (!canEdit(deck, userId)) throw new ForbiddenError('Só dá para mudar os seus próprios decks.');
  return deck;
}

export const BASIC_TEMPLATES: CardTemplate[] = ['recognition', 'recall'];

/** Um deck só de escrita ou de montar frases deixaria uma nota nova sem nenhum card. */
export const templatesForNewNotes = (used: CardTemplate[]): CardTemplate[] =>
  used.some((t) => BASIC_TEMPLATES.includes(t)) ? used : [...used, ...BASIC_TEMPLATES];
