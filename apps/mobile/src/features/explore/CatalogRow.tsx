import type { CatalogResult } from '@hitaru/core';
import { Badge, IconButton, ListItem } from '@hitaru/ui';
import { openDeck } from '@/components/DeckRow';
import { plural } from '@/shared/format';
import { CATEGORY_GLYPHS, CATEGORY_LABELS } from '@/shared/labels';

export function CatalogRow({ result, onAdd }: { result: CatalogResult; onAdd: () => void }) {
  const source = result.official ? 'Oficial' : `por ${result.authorName ?? 'comunidade'}`;
  return (
    <ListItem
      glyph={CATEGORY_GLYPHS[result.category]}
      title={result.title}
      meta={`${plural(result.cardCount, 'item', 'itens')} · ${CATEGORY_LABELS[result.category]} · ${source}`}
      trailing={result.added ? <Badge label="Adicionado" tone="success" /> : null}
      action={result.added ? null : <IconButton icon="plus" label={`Adicionar ${result.title}`} onPress={onAdd} />}
      onPress={() => openDeck(result.id)}
    />
  );
}
