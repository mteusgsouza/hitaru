import type { DeckId, NoteId } from '@hitaru/core';
import { Button, FieldNote, Text } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import { ConfirmDelete } from '@/components/ConfirmDelete';
import { FeedbackBox } from '@/components/FeedbackBox';
import { BackHeader, goBack } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { NoteFields } from '@/features/editing/NoteFields';
import { useNoteForm } from '@/features/editing/useNoteForm';
import { plural } from '@/shared/format';

const TEXTS = {
  create: { title: 'Novo card', submit: 'Adicionar card' },
  edit: { title: 'Editar card', submit: 'Salvar' },
};

export default function NoteFormScreen() {
  const { deckId, noteId, ...typed } =
    useLocalSearchParams<{ deckId: string; noteId?: string; expression?: string; reading?: string; meaning?: string }>();
  const form = useNoteForm({ ...typed, deckId: deckId as DeckId, noteId: noteId as NoteId | undefined });
  const { deck, draft, added, busy } = form;
  const texts = noteId ? TEXTS.edit : TEXTS.create;

  const save = async () => {
    if ((await form.save()) && noteId) goBack();
  };
  const remove = async () => {
    if (await form.remove()) goBack();
  };
  const footer = (
    <>
      <FieldNote error={form.error} />
      <Button title={texts.submit} variant="accent" size="lg" loading={busy} onPress={save} />
    </>
  );

  return (
    <Screen edges={['top', 'bottom']} footer={draft ? footer : null}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        {texts.title}
      </Text>
      {deck ? <Text color="textMuted">em {deck.title}</Text> : null}
      {added > 0 && !form.error ? <FeedbackBox tone="success" title={plural(added, 'card adicionado', 'cards adicionados')} /> : null}
      {draft ? <NoteFields draft={draft} patch={form.patch} onExpressionDone={form.fillFromDictionary} /> : <ScreenStatus error={form.error} />}
      {draft && noteId ? <ExistingNote fromAnki={form.fromAnki} busy={busy} onRemove={remove} /> : null}
    </Screen>
  );
}

function ExistingNote({ fromAnki, busy, onRemove }: { fromAnki: boolean; busy: boolean; onRemove: () => void }) {
  return (
    <>
      {fromAnki ? (
        <Text variant="caption" color="textMuted">
          Este card veio do Anki: as mudanças valem aqui no app, mas o arquivo exportado leva o texto original.
        </Text>
      ) : null}
      <ConfirmDelete title="Apagar card" question="Apagar este card?" busy={busy} onConfirm={onRemove}
        consequence="Ele some de todos os modos de estudo deste deck." />
    </>
  );
}
