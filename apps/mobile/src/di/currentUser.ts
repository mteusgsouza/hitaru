import type { Deck, UserId } from '@hitaru/core';

/**
 * Dono dos decks deste aparelho. Os dados aqui são sempre de uma pessoa só, com ou sem conta;
 * o servidor é que separa as contas.
 */
export const LOCAL_USER_ID = 'local' as UserId;

/** Publicado por outra pessoa. */
export const isCommunityDeck = ({ ownerId }: Deck) => ownerId !== null && ownerId !== LOCAL_USER_ID;
