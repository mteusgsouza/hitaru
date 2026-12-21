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

  const decks = data && (tab === 'mine' ? data.filter((d) => d.deck.ownerId === LOCAL_USER_ID) : data);
  return { tab, setTab, decks, error };
}
