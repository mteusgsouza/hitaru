import type { DeckCategory } from '@hitaru/core';
import { Chip, EmptyState, Text, TextField, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { SectionHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { CatalogRow } from '@/features/explore/CatalogRow';
import { FeaturedDeck } from '@/features/explore/FeaturedDeck';
import { useCatalogSearch } from '@/features/explore/useCatalogSearch';
import { CATEGORY_LABELS } from '@/shared/labels';

const FILTERS: (DeckCategory | null)[] = [null, 'kana', 'kanji', 'vocabulary', 'grammar'];

export default function ExploreScreen() {
  const { text, setText, category, setCategory, results, error, add } = useCatalogSearch();
  const styles = useStyles();
  const featured = !text && !category ? results?.find((r) => r.category === 'kana') : undefined;

  return (
    <Screen>
      <Text variant="title" accessibilityRole="header">
        Explorar
      </Text>
      <TextField label="Buscar decks" hideLabel icon="search" placeholder="Buscar decks, temas…" value={text} onChangeText={setText} />
      <View style={styles.chips}>
        {FILTERS.map((filter) => (
          <Chip
            key={filter ?? 'all'}
            label={filter ? CATEGORY_LABELS[filter] : 'Todos'}
            selected={filter === category}
            onPress={() => setCategory(filter)}
          />
        ))}
      </View>
      {error ? <Text color="accent">{error}</Text> : null}
      {featured ? <FeaturedDeck result={featured} /> : null}
      <SectionHeader title="Decks" />
      {results === null ? <ScreenStatus /> : null}
      {results?.length === 0 ? (
        <EmptyState glyph="無" title="Nada encontrado" message="Tente outra busca ou categoria." />
      ) : null}
      {results?.map((result) => <CatalogRow key={result.id} result={result} onAdd={() => add(result.id)} />)}
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
}));
