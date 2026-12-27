import { SENTENCE_FIELDS, type DeckId, type NoteId } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

export interface NoteDraft {
  expression: string;
  reading: string;
  meaning: string;
  segments: string;
}

export interface NoteTarget {
  deckId: DeckId;
  noteId?: NoteId;
  /** Texto já digitado no "Card rápido". */
  expression?: string;
  /** Vindos do dicionário, junto com o texto. */
  reading?: string;
  meaning?: string;
}

const EMPTY: NoteDraft = { expression: '', reading: '', meaning: '', segments: '' };

/** Novo card ou, com `noteId`, edição de um existente. */
export function useNoteForm({ deckId, noteId, expression = '', reading = '', meaning = '' }: NoteTarget) {
  const { getDeckNotes, saveNote, deleteNote, dictionary } = useServices();
  const [changes, setChanges] = useState<Partial<NoteDraft>>({});
  const [added, setAdded] = useState(0);
  const action = useAction();

  const load = useCallback(async () => {
    const { deck, notes, fromAnki } = await getDeckNotes.execute(deckId, LOCAL_USER_ID);
    const fields = notes.find((n) => n.id === noteId)?.fields;
    const given = reading || meaning ? { reading, meaning } : null;
    const known = noteId || !expression ? null : (given ?? (await dictionary.lookup(expression)));
    const draft: NoteDraft = fields
      ? { ...fields, segments: fields.extra[SENTENCE_FIELDS.segments] ?? '' }
      : { ...EMPTY, expression, ...known };
    return { deck, draft, fromAnki: noteId ? fromAnki.has(noteId) : false };
  }, [getDeckNotes, dictionary, deckId, noteId, expression, reading, meaning]);
  const { data, error } = useAsyncData(load);

  const draft = data ? { ...data.draft, ...changes } : null;
  const patch = (p: Partial<NoteDraft>) => setChanges((c) => ({ ...c, ...p }));

  /** Preenche só o que está vazio: o que o usuário escreveu vale mais. */
  const fillFromDictionary = async () => {
    if (!draft?.expression.trim() || (draft.reading && draft.meaning)) return;
    const known = await dictionary.lookup(draft.expression.trim());
    if (known) setChanges((c) => ({ ...c, reading: draft.reading || known.reading, meaning: draft.meaning || known.meaning }));
  };

  const save = async () => {
    const saved = await action.run(async () => {
      if (!draft) return false;
      const { segments, ...typed } = draft;
      await saveNote.execute({
        id: noteId, deckId, userId: LOCAL_USER_ID, expression: typed.expression, reading: typed.reading, meaning: typed.meaning, segments,
      });
      return true;
    });
    if (saved && !noteId) {
      // Pronto para o próximo card.
      setChanges(EMPTY);
      setAdded((n) => n + 1);
    }
    return saved ?? false;
  };

  const remove = async () =>
    (await action.run(async () => {
      if (noteId) await deleteNote.execute(noteId, LOCAL_USER_ID);
      return true;
    })) ?? false;

  return {
    deck: data?.deck ?? null,
    fromAnki: data?.fromAnki ?? false,
    draft,
    patch,
    fillFromDictionary,
    save,
    remove,
    added,
    busy: action.busy,
    error: action.error ?? error,
  };
}
