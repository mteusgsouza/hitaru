import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';

export type MyDecksTab = 'studying' | 'mine';

export function useMyDecks() {
  const { getDeckOverviews } = useServices();
  const [tab, setTab] = useState<MyDecksTab>('studying');
  const load = useCallback(() => getDeckOverviews.execute(), [getDeckOverviews]);
  const { data, error } = useAsyncData(load);

  const mine = data?.filter((d) => d.deck.ownerId === LOCAL_USER_ID) ?? null;
  const [latest] = [...(mine ?? [])].sort((a, b) => b.deck.updatedAt.getTime() - a.deck.updatedAt.getTime());
  /** `latestMine`: o deck do usuário mexido por último. */
  return { tab, setTab, decks: tab === 'mine' ? mine : data, latestMine: latest?.deck ?? null, error };
}
