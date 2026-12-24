import { Button, EmptyState, Text } from '@hitaru/ui';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ImportPreview } from '@/features/anki/ImportPreview';
import { ImportResult } from '@/features/anki/ImportResult';
import { useAnkiImport, type AnkiImportState } from '@/features/anki/useAnkiImport';

export default function AnkiImportScreen() {
  const state = useAnkiImport();
  const { preview, result, error } = state;
  return (
    <Screen edges={['top', 'bottom']} footer={<Actions state={state} />}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        Importar do Anki
      </Text>
      {error ? <Text color="accent">{error}</Text> : null}
      <ImportPreview state={state} />
      {result ? <ImportResult result={result} /> : null}
      {!preview && !result ? (
        <EmptyState
          glyph="札"
          title="Traga seus decks"
          message="No Anki, exporte o deck como .apkg com a opção de incluir o agendamento. Seu progresso e o histórico vêm junto."
        />
      ) : null}
    </Screen>
  );
}

function Actions({ state: { preview, result, busy, pick, confirm } }: { state: AnkiImportState }) {
  if (!preview) {
    const title = result ? 'Importar outro arquivo' : 'Escolher arquivo .apkg';
    return <Button title={title} variant={result ? 'secondary' : 'accent'} size="lg" loading={busy} onPress={pick} />;
  }
  return (
    <>
      <Button title="Importar" variant="accent" size="lg" loading={busy} onPress={confirm} />
      <Button title="Escolher outro arquivo" variant="secondary" disabled={busy} onPress={pick} />
    </>
  );
}
