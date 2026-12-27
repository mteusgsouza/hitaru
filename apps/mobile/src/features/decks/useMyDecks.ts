import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';
import { isOwn, ownDecks } from './ownDecks';

export type MyDecksTab = 'studying' | 'mine';

export function useMyDecks() {
  const { getDeckOverviews } = useServices();
  const [tab, setTab] = useState<MyDecksTab>('studying');
  const load = useCallback(() => getDeckOverviews.execute(), [getDeckOverviews]);
  const { data, error } = useAsyncData(load);

  const mine = data?.filter(isOwn) ?? null;
  const [latest] = ownDecks(data ?? []);
  /** `latestMine`: o deck do usuário mexido por último. */
  return { tab, setTab, decks: tab === 'mine' ? mine : data, latestMine: latest ?? null, error };
}
