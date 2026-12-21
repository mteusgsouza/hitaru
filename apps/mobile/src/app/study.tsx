import type { CardTemplate, DeckId } from '@hitaru/core';
import { Button, RatingBar, Text } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { PLAYABLE_MODES } from '@/features/deck/useDeckDetail';
import { Flashcard } from '@/features/study/Flashcard';
import { SessionDone } from '@/features/study/SessionDone';
import { StudyHeader } from '@/features/study/StudyHeader';
import { useStudySession } from '@/features/study/useStudySession';
import { MODE_LABELS } from '@/shared/labels';

export default function StudyScreen() {
  const params = useLocalSearchParams<{ mode?: string; deckId?: string }>();
  const mode: CardTemplate = PLAYABLE_MODES.find((m) => m === params.mode) ?? 'recognition';
  const session = useStudySession(mode, params.deckId as DeckId | undefined);
  const { item, revealed, intervals } = session;

  if (session.loading) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenStatus />
      </Screen>
    );
  }
  if (!item) return <SessionDone answered={session.total} modeLabel={MODE_LABELS[mode]} error={session.error} />;

  const actions =
    revealed && intervals ? (
      <RatingBar intervals={intervals} onRate={session.rate} />
    ) : (
      <Button title="Mostrar resposta" size="lg" onPress={session.reveal} />
    );

  return (
    <Screen edges={['top', 'bottom']} footer={actions}>
      <StudyHeader
        position={session.index + 1}
        total={session.total}
        badges={[item.deckTitle, item.card.srs.phase === 'new' ? 'Novo' : 'Revisão', MODE_LABELS[mode]]}
      />
      {session.error ? <Text color="accent">{session.error}</Text> : null}
      <Flashcard item={item} revealed={revealed} onReveal={session.reveal} />
    </Screen>
  );
}
