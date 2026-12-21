import type { ImmersionEntryId } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';
import { draftOf, emptyDraft, toInput, type EntryDraft } from './entryDraft';

/** Novo registro ou, com `id`, edição de um existente. */
export function useEntryForm(id?: ImmersionEntryId) {
  const { getEntryDetail, logImmersion, clock } = useServices();
  const load = useCallback(
    async () => (id ? draftOf((await getEntryDetail.execute(id, LOCAL_USER_ID)).entry) : emptyDraft),
    [getEntryDetail, id],
  );
  const { data: initial, error } = useAsyncData(load);
  const [changes, setChanges] = useState<Partial<EntryDraft>>({});
  const action = useAction();

  const draft = initial ? { ...initial, ...changes } : null;
  const patch = (p: Partial<EntryDraft>) => setChanges((c) => ({ ...c, ...p }));
  const save = () =>
    action.run(async () => (draft ? logImmersion.execute({ ...toInput(draft, clock.now()), id }) : null));

  return { draft, patch, save, busy: action.busy, error: action.error ?? error };
}
