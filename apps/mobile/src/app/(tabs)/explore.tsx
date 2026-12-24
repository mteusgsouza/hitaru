import type { CatalogResult, DeckCategory, DeckId } from '@hitaru/core';
import { Button, Cascade, Chip, EmptyState, Text, TextField, makeStyles } from '@hitaru/ui';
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
  const { text, setText, category, setCategory, results, shownCategory, partial, showMore, error, add } = useCatalogSearch();
  const styles = useStyles();
  const featured = !text && !shownCategory ? results?.find((r) => r.category === 'kana') : undefined;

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
      <Cascade>{featured ? <FeaturedDeck result={featured} /> : null}</Cascade>
      <SectionHeader title="Decks" />
      <Results results={results} category={shownCategory} partial={partial} onAdd={add} />
      {showMore ? <Button title="Mostrar mais" variant="secondary" onPress={showMore} /> : null}
    </Screen>
  );
}

interface ResultsProps {
  results: CatalogResult[] | null;
  category: DeckCategory | null;
  partial: boolean;
  onAdd: (id: DeckId) => void;
}

function Results({ results, category, partial, onAdd }: ResultsProps) {
  if (results === null) return <ScreenStatus />;
  return (
    <>
      {partial ? (
        <Text variant="caption" color="textMuted">
          Sem acesso aos decks da comunidade agora. Estes já vêm no app.
        </Text>
      ) : null}
      <Cascade key={category ?? 'all'}>
        {results.length === 0 ? <EmptyState glyph="無" title="Nada encontrado" message="Tente outra busca ou categoria." /> : null}
        {results.map((result) => <CatalogRow key={result.id} result={result} onAdd={() => onAdd(result.id)} />)}
      </Cascade>
    </>
  );
}

const useStyles = makeStyles((t) => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
}));
