import { canPublish, type Deck } from '@hitaru/core';
import { Button, Text } from '@hitaru/ui';
import { isCommunityDeck, LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { openScreen } from '@/navigation/openScreen';

/** No detalhe do deck: publicar o que é meu, denunciar o que é de outra pessoa. */
export function CommunitySection({ deck }: { deck: Deck }) {
  const { hasAccounts } = useServices();
  if (!hasAccounts) return null;
  if (isCommunityDeck(deck)) {
    const params = { deckId: deck.id, title: deck.title };
    return <Button title="Denunciar deck" variant="ghost" onPress={() => openScreen({ pathname: '/report', params })} />;
  }
  if (deck.ownerId !== LOCAL_USER_ID || !canPublish(deck)) return null;
  const published = deck.visibility === 'public';
  return (
    <>
      <Text variant="heading">Comunidade</Text>
      {published ? (
        <Text variant="caption" color="textMuted">
          Publicado no Explorar · versão {deck.version}
        </Text>
      ) : null}
      <Button title={published ? 'Atualizar ou retirar' : 'Publicar na comunidade'} variant="secondary"
        onPress={() => openScreen({ pathname: '/publish', params: { deckId: deck.id } })} />
    </>
  );
}
