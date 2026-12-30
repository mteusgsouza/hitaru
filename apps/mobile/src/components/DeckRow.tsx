import { dueTotal, type DeckOverview } from '@hitaru/core';
import { Badge, ListItem } from '@hitaru/ui';
import { openScreen } from '@/navigation/openScreen';
import { percent, plural } from '@/shared/format';
import { CATEGORY_GLYPHS } from '@/shared/labels';

export const openDeck = (id: string) => openScreen({ pathname: '/deck/[id]', params: { id } });

/** Linha de um deck do dispositivo, com o progresso e o que vence hoje. */
export function DeckRow({ overview }: { overview: DeckOverview }) {
  const due = dueTotal(overview);
  return (
    <ListItem
      glyph={CATEGORY_GLYPHS[overview.deck.category]}
      title={overview.deck.title}
      meta={`${plural(overview.noteCount, 'card', 'cards')} · ${percent(overview.studied)} estudado`}
      trailing={due > 0 ? <Badge label={String(due)} /> : null}
      onPress={() => openDeck(overview.deck.id)}
    />
  );
}
