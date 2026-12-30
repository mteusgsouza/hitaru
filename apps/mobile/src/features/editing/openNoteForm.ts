import { openScreen } from '@/navigation/openScreen';
import type { NoteTarget } from './useNoteForm';

export const openNoteForm = (target: NoteTarget) => openScreen({ pathname: '/note/form', params: { ...target } });
