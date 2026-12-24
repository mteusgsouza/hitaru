import { router } from 'expo-router';
import type { NoteTarget } from './useNoteForm';

export const openNoteForm = (target: NoteTarget) => router.push({ pathname: '/note/form', params: { ...target } });
