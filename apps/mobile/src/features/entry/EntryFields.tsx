import { hasEpisodes } from '@hitaru/core';
import { TextField } from '@hitaru/ui';
import { ChipGroup } from '@/components/ChipGroup';
import { COMPREHENSION_OPTIONS, KIND_LABELS, KINDS } from '@/shared/immersionLabels';
import { LIMITS, roomFor } from '@/shared/limits';
import type { EntryDraft } from './entryDraft';

const KIND_OPTIONS = KINDS.map((value) => ({ value, label: KIND_LABELS[value] }));

const CHAT_OPTIONS = [
  { value: 'watched', label: 'Só assisti' },
  { value: 'joined', label: 'Participei' },
] as const;

interface FieldsProps {
  draft: EntryDraft;
  patch: (p: Partial<EntryDraft>) => void;
}

export function EntryFields({ draft, patch, editing }: FieldsProps & { editing: boolean }) {
  const days = [
    ...(editing ? [{ value: 'keep' as const, label: 'Manter data' }] : []),
    { value: 'today' as const, label: 'Hoje' },
    { value: 'yesterday' as const, label: 'Ontem' },
  ];
  return (
    <>
      <ChipGroup label="Tipo" options={KIND_OPTIONS} value={draft.kind} onChange={(kind) => patch({ kind })} />
      <TextField label={hasEpisodes(draft.kind) ? 'Título' : 'Título ou canal'} value={draft.title}
        maxLength={roomFor(draft.title, LIMITS.title)} onChangeText={(title) => patch({ title })} />
      <KindDetail draft={draft} patch={patch} />
      <TextField label="Minutos" keyboardType="number-pad" value={draft.minutes}
        onChangeText={(minutes) => patch({ minutes })} />
      <ChipGroup label="Quando" options={days} value={draft.day} onChange={(day) => patch({ day })} />
      <ChipGroup label="Quanto você entendeu?" options={COMPREHENSION_OPTIONS} value={draft.comprehension}
        onChange={(comprehension) => patch({ comprehension })} />
    </>
  );
}

/** O que só alguns tipos têm: o chat numa live, o número de episódio ou capítulo nas obras. */
function KindDetail({ draft, patch }: FieldsProps) {
  if (draft.kind === 'live') {
    return (
      <ChipGroup label="Participou do chat?" options={CHAT_OPTIONS} value={draft.joinedChat ? 'joined' : 'watched'}
        onChange={(choice) => patch({ joinedChat: choice === 'joined' })} />
    );
  }
  if (!hasEpisodes(draft.kind)) return null;
  return (
    <TextField label="Episódio ou capítulo (opcional)" keyboardType="number-pad" value={draft.episode}
      onChangeText={(episode) => patch({ episode })} />
  );
}
