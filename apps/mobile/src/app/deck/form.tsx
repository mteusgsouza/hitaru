import type { DeckCategory, DeckId } from '@hitaru/core';
import { Button, FieldNote, Text, TextField } from '@hitaru/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { ChipGroup } from '@/components/ChipGroup';
import { ConfirmDelete } from '@/components/ConfirmDelete';
import { BackHeader, goBack } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { useDeckForm } from '@/features/editing/useDeckForm';
import { CATEGORY_LABELS } from '@/shared/labels';
import { LIMITS } from '@/shared/limits';

const CATEGORIES = (Object.keys(CATEGORY_LABELS) as DeckCategory[]).map((value) => ({ value, label: CATEGORY_LABELS[value] }));

export default function DeckFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const form = useDeckForm(id as DeckId | undefined);
  const { draft, patch } = form;

  const save = async () => {
    const deck = await form.save();
    if (!deck) return;
    if (id) goBack();
    else router.replace({ pathname: '/deck/[id]', params: { id: deck.id } });
  };
  const remove = async () => {
    if (await form.remove()) router.dismissTo('/decks');
  };
  const footer = (
    <>
      <FieldNote error={form.error} />
      <Button title={id ? 'Salvar' : 'Criar deck'} variant="accent" size="lg" loading={form.busy} onPress={save} />
    </>
  );

  return (
    <Screen edges={['top', 'bottom']} footer={draft ? footer : null}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        {id ? 'Editar deck' : 'Novo deck'}
      </Text>
      {draft ? (
        <>
          <TextField label="Título" value={draft.title} onChangeText={(title) => patch({ title })} maxLength={LIMITS.title} />
          <TextField label="Descrição (opcional)" value={draft.description} maxLength={LIMITS.description}
            onChangeText={(description) => patch({ description })} />
          <ChipGroup label="Tipo de conteúdo" options={CATEGORIES} value={draft.category}
            onChange={(category) => patch({ category })} />
          {id ? (
            <ConfirmDelete title="Apagar deck" question="Apagar este deck?" busy={form.busy} onConfirm={remove}
              consequence="Os cards e o agendamento deles somem. Sua sequência e sua evolução continuam." />
          ) : null}
        </>
      ) : (
        <ScreenStatus error={form.error} />
      )}
    </Screen>
  );
}
