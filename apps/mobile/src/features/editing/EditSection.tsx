import type { Deck } from '@hitaru/core';
import { Button } from '@hitaru/ui';
import { router } from 'expo-router';
import { LOCAL_USER_ID } from '@/di/currentUser';

/** No detalhe: ver e mudar os cards, só nos decks do usuário. */
export function EditSection({ deck }: { deck: Deck }) {
  if (deck.ownerId !== LOCAL_USER_ID) return null;
  return (
    <Button title="Ver e editar cards" variant="secondary"
      onPress={() => router.push({ pathname: '/deck/notes', params: { id: deck.id } })} />
  );
}
