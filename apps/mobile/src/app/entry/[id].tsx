import type { ImmersionEntryId } from '@hitaru/core';
import { Button, Text } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import { BackHeader, SectionHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { AddPhrase } from '@/features/entry/AddPhrase';
import { ChipGroup } from '@/components/ChipGroup';
import { DeckTarget } from '@/features/entry/DeckTarget';
import { PhraseRow } from '@/features/entry/PhraseRow';
import { useEntry, type EntryState } from '@/features/entry/useEntry';
import { openScreen } from '@/navigation/openScreen';
import { plural } from '@/shared/format';
import { COMPREHENSION_OPTIONS, entryMeta } from '@/shared/immersionLabels';

export default function EntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useEntry(id as ImmersionEntryId);
  const { detail, error } = state;
  const edit = () => openScreen({ pathname: '/entry/form', params: { id } });

  return (
    <Screen edges={['top', 'bottom']} footer={detail ? <DeckTarget state={state} /> : null}>
      <BackHeader trailing={detail ? <Button title="Editar" variant="secondary" fullWidth={false} onPress={edit} /> : null} />
      {detail ? <Content state={state} detail={detail} /> : <ScreenStatus error={error} />}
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
      <SectionHeader title="Frases anotadas" />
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
