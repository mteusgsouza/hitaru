import type { DeckId, SyncAnkiResult } from '@hitaru/core';
import { useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { plural } from '@/shared/format';
import { useAction } from '@/shared/useAction';

const APP_NAMES = { anki: 'Anki', ankidroid: 'AnkiDroid' };

function syncMessage({ pulled, pushed, missing }: SyncAnkiResult): string {
  const parts = [
    pushed > 0 ? `${plural(pushed, 'resposta enviada', 'respostas enviadas')}` : null,
    pulled > 0 ? `${plural(pulled, 'resposta recebida', 'respostas recebidas')}` : null,
  ].filter(Boolean);
  const done = parts.length > 0 ? `${parts.join(' e ')}.` : 'Tudo já estava em dia.';
  return missing > 0 ? `${done} ${plural(missing, 'card não está', 'cards não estão')} no Anki aberto.` : done;
}

/** Exportar um deck e trocar o progresso com o Anki. `onSynced` recarrega a tela. */
export function useAnkiDeck(deckId: DeckId, onSynced: () => Promise<void>) {
  const { exportAnkiDeck, syncAnkiDeck, ankiApp, files } = useServices();
  const [message, setMessage] = useState<string | null>(null);
  const { run, error, busy } = useAction();

  const exportDeck = () =>
    run(async () => {
      setMessage(null);
      const { name, bytes, cardCount, skipped } = await exportAnkiDeck.execute(deckId);
      await files.deliver({ name, bytes });
      const kept = skipped > 0 ? ` ${plural(skipped, 'card de modo próprio do app ficou', 'cards de modos próprios do app ficaram')} de fora.` : '';
      setMessage(`${plural(cardCount, 'card exportado', 'cards exportados')} com o progresso.${kept}`);
    });

  const sync = () =>
    run(async () => {
      setMessage(null);
      setMessage(syncMessage(await syncAnkiDeck.execute(deckId)));
      await onSynced();
    });

  return { exportDeck, sync, appName: ankiApp && APP_NAMES[ankiApp], message, error, busy };
}
