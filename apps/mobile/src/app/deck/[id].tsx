import type { DeckId } from '@hitaru/core';
import { Text } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { AnkiSection } from '@/features/anki/AnkiSection';
import { CommunitySection } from '@/features/community/CommunitySection';
import { DeckActions } from '@/features/deck/DeckActions';
import { DeckUpdate } from '@/features/deck/DeckUpdate';
import { ModePicker, MoreModes, NewCardLimit, SessionMode } from '@/features/deck/DeckModes';
import { DeckStats, DeckTitle } from '@/features/deck/DeckSummary';
import { EditSection } from '@/features/editing/EditSection';
import { useDeckDetail } from '@/features/deck/useDeckDetail';

export default function DeckScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useDeckDetail(id as DeckId);
  const { detail, error } = state;

  return (
    <Screen edges={['top', 'bottom']} footer={detail ? <DeckActions state={state} /> : null}>
      <BackHeader />
      {error ? <Text color="accent">{error}</Text> : null}
      {!detail && !error ? <ScreenStatus /> : null}
      {detail ? (
        <>
          <DeckTitle detail={detail} />
          {detail.overview ? <DeckUpdate deckId={detail.deck.id} onUpdated={state.reload} /> : null}
          <Modes state={state} />
          <DeckStats detail={detail} />
          <EditSection deck={detail.deck} />
          {detail.overview && detail.noteCount > 0 ? <AnkiSection deckId={detail.deck.id} onSynced={state.reload} /> : null}
          <CommunitySection deck={detail.deck} />
        </>
      ) : null}
    </Screen>
  );
}

function Modes({ state }: { state: ReturnType<typeof useDeckDetail> }) {
  const { detail, offered, selected, toggleMode, studyMode, pickStudyMode, setNewScope, missing, addMode } = state;
  if (!detail?.overview) return <ModePicker offered={offered} selected={selected} onToggle={toggleMode} />;
  const { limits } = detail.deck;
  return (
    <>
      {studyMode ? <SessionMode offered={offered} value={studyMode} onChange={pickStudyMode} /> : null}
      {detail.templates.length > 1 ? (
        <NewCardLimit perDay={limits.newPerDay} value={limits.newScope} onChange={setNewScope} />
      ) : null}
      <MoreModes missing={missing} onAdd={addMode} />
    </>
  );
}
