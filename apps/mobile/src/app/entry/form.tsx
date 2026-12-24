import type { ImmersionEntryId } from '@hitaru/core';
import { Button, Text, TextField } from '@hitaru/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { BackHeader, goBack } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { ConfirmDelete } from '@/components/ConfirmDelete';
import { ChipGroup } from '@/components/ChipGroup';
import type { EntryDraft } from '@/features/entry/entryDraft';
import { useEntryForm } from '@/features/entry/useEntryForm';
import { COMPREHENSION_OPTIONS, KIND_LABELS, KINDS } from '@/shared/immersionLabels';

const KIND_OPTIONS = KINDS.map((value) => ({ value, label: KIND_LABELS[value] }));

export default function EntryFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const form = useEntryForm(id as ImmersionEntryId | undefined);

  const save = async () => {
    const entry = await form.save();
    if (!entry) return;
    if (id) goBack();
    else router.replace({ pathname: '/entry/[id]', params: { id: entry.id } });
  };
  const remove = async () => {
    if (await form.remove()) router.dismissTo('/diary');
  };
  const footer = <Button title="Salvar" variant="accent" size="lg" loading={form.busy} onPress={save} />;

  return (
    <Screen edges={['top', 'bottom']} footer={form.draft ? footer : null}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        {id ? 'Editar registro' : 'Registrar imersão'}
      </Text>
      {form.error ? <Text color="accent">{form.error}</Text> : null}
      {form.draft ? <Fields draft={form.draft} patch={form.patch} editing={!!id} /> : <ScreenStatus />}
      {form.draft && id ? (
        <ConfirmDelete title="Apagar registro" question="Apagar este registro?" busy={form.busy} onConfirm={remove}
          consequence="Os minutos e as frases dele saem do diário. Os cards já criados continuam nos decks." />
      ) : null}
    </Screen>
  );
}

interface FieldsProps {
  draft: EntryDraft;
  patch: (p: Partial<EntryDraft>) => void;
  editing: boolean;
}

function Fields({ draft, patch, editing }: FieldsProps) {
  const days = [
    ...(editing ? [{ value: 'keep' as const, label: 'Manter data' }] : []),
    { value: 'today' as const, label: 'Hoje' },
    { value: 'yesterday' as const, label: 'Ontem' },
  ];
  return (
    <>
      <ChipGroup label="Tipo" options={KIND_OPTIONS} value={draft.kind} onChange={(kind) => patch({ kind })} />
      <TextField label="Título" value={draft.title} onChangeText={(title) => patch({ title })} />
      <TextField label="Episódio ou capítulo (opcional)" keyboardType="number-pad" value={draft.episode}
        onChangeText={(episode) => patch({ episode })} />
      <TextField label="Minutos" keyboardType="number-pad" value={draft.minutes}
        onChangeText={(minutes) => patch({ minutes })} />
      <ChipGroup label="Quando" options={days} value={draft.day} onChange={(day) => patch({ day })} />
      <ChipGroup label="Quanto você entendeu?" options={COMPREHENSION_OPTIONS} value={draft.comprehension}
        onChange={(comprehension) => patch({ comprehension })} />
    </>
  );
}
