import type { DeckId } from '@hitaru/core';
import { Button, Text } from '@hitaru/ui';
import { useAnkiDeck } from './useAnkiDeck';

interface AnkiSectionProps {
  deckId: DeckId;
  onSynced: () => Promise<void>;
}

/** No detalhe do deck: levar o progresso para o Anki e trazer de volta. */
export function AnkiSection({ deckId, onSynced }: AnkiSectionProps) {
  const { exportDeck, sync, appName, message, error, busy } = useAnkiDeck(deckId, onSynced);
  return (
    <>
      <Text variant="heading">Anki</Text>
      <Button title="Exportar para o Anki" variant="secondary" disabled={busy} onPress={exportDeck} />
      {appName ? <Button title={`Sincronizar com o ${appName}`} variant="secondary" disabled={busy} onPress={sync} /> : null}
      {error ? <Text color="accent">{error}</Text> : null}
      {message ? (
        <Text variant="caption" color="textMuted" accessibilityLiveRegion="polite">
          {message}
        </Text>
      ) : null}
    </>
  );
}
