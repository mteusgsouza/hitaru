import type { ImmersionEntryId } from '@hitaru/core';
import { Button, Text } from '@hitaru/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { BackHeader, SectionHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { AddPhrase } from '@/features/entry/AddPhrase';
import { ChipGroup } from '@/components/ChipGroup';
import { DeckTarget } from '@/features/entry/DeckTarget';
import { PhraseRow } from '@/features/entry/PhraseRow';
import { useEntry, type EntryState } from '@/features/entry/useEntry';
import { plural } from '@/shared/format';
import { COMPREHENSION_OPTIONS, entryMeta } from '@/shared/immersionLabels';

export default function EntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useEntry(id as ImmersionEntryId);
  const { detail, error } = state;
  const edit = () => router.push({ pathname: '/entry/form', params: { id } });

  return (
    <Screen edges={['top', 'bottom']} footer={detail ? <DeckTarget state={state} /> : null}>
      <BackHeader trailing={<Button title="Editar" variant="secondary" fullWidth={false} onPress={edit} />} />
      {error ? <Text color="accent">{error}</Text> : null}
      {!detail && !error ? <ScreenStatus /> : null}
      {detail ? <Content state={state} detail={detail} /> : null}
    </Screen>
  );
}

function Content({ state, detail }: { state: EntryState; detail: NonNullable<EntryState['detail']> }) {
  const { entry, phrases } = detail;
  return (
    <>
      <Text variant="title" accessibilityRole="header">
        {entry.title}
      </Text>
      <Text variant="caption" color="textMuted">
        {entryMeta(entry, state.now)}
      </Text>
      <ChipGroup label="Quanto você entendeu?" options={COMPREHENSION_OPTIONS} value={entry.comprehension}
        onChange={state.setComprehension} />
      <SectionHeader title="Frases que você pegou" />
      <Text variant="caption" color="textMuted">
        {plural(state.selected.length, 'selecionada', 'selecionadas')}
      </Text>
      {phrases.map((phrase) => (
        <PhraseRow key={phrase.id} phrase={phrase} selected={state.selected.includes(phrase.id)}
          onToggle={() => state.toggle(phrase.id)} onEdit={(change) => state.editPhrase(phrase, change)}
          onRemove={() => state.removePhrase(phrase)} />
      ))}
      <AddPhrase onAdd={state.addPhrase} />
    </>
  );
}
