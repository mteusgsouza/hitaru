import type { Deck } from '@hitaru/core';
import { Button } from '@hitaru/ui';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { openScreen } from '@/navigation/openScreen';

/** No detalhe: ver e mudar os cards, só nos decks do usuário. */
export function EditSection({ deck }: { deck: Deck }) {
  if (deck.ownerId !== LOCAL_USER_ID) return null;
  return (
    <Button title="Ver e editar cards" variant="secondary"
      onPress={() => openScreen({ pathname: '/deck/notes', params: { id: deck.id } })} />
  );
}
