import type { DeckId } from '@hitaru/core';
import { Button, Surface, Text, makeStyles } from '@hitaru/ui';
import { useCallback } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

/** Aparece quando o catálogo tem uma versão mais nova do deck que está no aparelho. */
export function DeckUpdate({ deckId, onUpdated }: { deckId: DeckId; onUpdated: () => Promise<void> }) {
  const styles = useStyles();
  const { checkDeckUpdate, updateCatalogDeck } = useServices();
  const check = useCallback(() => checkDeckUpdate.execute(deckId, LOCAL_USER_ID), [checkDeckUpdate, deckId]);
  const { data: available, reload } = useAsyncData(check);
  const { run, busy, error } = useAction();
  if (!available) return null;

  const update = () =>
    run(async () => {
      await updateCatalogDeck.execute(deckId, LOCAL_USER_ID);
      await Promise.all([reload(), onUpdated()]);
    });
  return (
    <Surface style={styles.box}>
      <Text weight="semibold">Este deck tem uma versão nova</Text>
      <Text variant="caption" color="textMuted">
        Seu progresso continua. Itens que saíram do deck deixam de aparecer no estudo.
      </Text>
      {error ? <Text color="accent">{error}</Text> : null}
      <Button title="Atualizar deck" variant="secondary" loading={busy} onPress={update} />
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({ box: { gap: t.spacing(2) } }));
