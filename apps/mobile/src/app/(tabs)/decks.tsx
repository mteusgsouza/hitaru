import { Button, EmptyState, SegmentedControl, Text } from '@hitaru/ui';
import { DeckRow } from '@/components/DeckRow';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { QuickCard } from '@/features/decks/QuickCard';
import { useMyDecks } from '@/features/decks/useMyDecks';
import { openScreen } from '@/navigation/openScreen';

const TABS = [
  { value: 'studying', label: 'Estudando' },
  { value: 'mine', label: 'Criados por mim' },
] as const;

export default function MyDecksScreen() {
  const { tab, setTab, decks, latestMine, error } = useMyDecks();
  const mine = tab === 'mine';
  return (
    <Screen>
      <Text variant="title" accessibilityRole="header">
        Meus decks
      </Text>
      <SegmentedControl options={TABS} value={tab} onChange={setTab} />
      {decks === null ? <ScreenStatus error={error} /> : null}
      {decks?.length === 0 ? (
        <EmptyState
          glyph="札"
          title={mine ? 'Nenhum deck seu ainda' : 'Nenhum deck por aqui'}
          message={mine ? 'Crie um do zero ou use "Criar minha versão" num deck pronto.' : 'Adicione um deck no Explorar.'}
          action={<Button title="Explorar decks" variant="accent" onPress={() => openScreen('/explore')} />}
        />
      ) : null}
      {decks?.map((overview) => <DeckRow key={overview.deck.id} overview={overview} />)}
      {mine && latestMine ? <QuickCard deck={latestMine} /> : null}
      <Button title="Novo deck" variant="secondary" onPress={() => openScreen('/deck/form')} />
      <Button title="Importar do Anki" variant="secondary" onPress={() => openScreen('/anki-import')} />
    </Screen>
  );
}
