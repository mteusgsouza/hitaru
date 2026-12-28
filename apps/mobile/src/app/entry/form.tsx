import type { ImmersionEntryId } from '@hitaru/core';
import { Button, Text } from '@hitaru/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { BackHeader, goBack } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { ConfirmDelete } from '@/components/ConfirmDelete';
import { EntryFields } from '@/features/entry/EntryFields';
import { useEntryForm } from '@/features/entry/useEntryForm';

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
      {form.draft ? <EntryFields draft={form.draft} patch={form.patch} editing={!!id} /> : <ScreenStatus />}
      {form.draft && id ? (
        <ConfirmDelete title="Apagar registro" question="Apagar este registro?" busy={form.busy} onConfirm={remove}
          consequence="Os minutos e as frases dele saem do diário. Os cards já criados continuam nos decks." />
      ) : null}
    </Screen>
  );
}
