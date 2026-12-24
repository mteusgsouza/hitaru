import type { ImportAnkiResult } from '@hitaru/core';
import { EmptyState, ListItem } from '@hitaru/ui';
import { openDeck } from '@/components/DeckRow';
import { plural } from '@/shared/format';

function summary({ added, matched }: ImportAnkiResult): string {
  const parts = [
    added > 0 ? plural(added, 'nota adicionada', 'notas adicionadas') : null,
    matched > 0 ? `${plural(matched, 'nota que você já tinha', 'notas que você já tinha')}, com o progresso atualizado` : null,
  ];
  return `${parts.filter(Boolean).join(' e ')}.`;
}

export function ImportResult({ result }: { result: ImportAnkiResult }) {
  return (
    <>
      <EmptyState glyph="済" title="Importação concluída" message={summary(result)} />
      {result.decks.map((deck) => (
        <ListItem key={deck.id} glyph="札" title={deck.title} meta="Abrir deck" onPress={() => openDeck(deck.id)} />
      ))}
    </>
  );
}
