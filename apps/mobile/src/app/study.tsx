import { CARD_TEMPLATES, supportsMode, type CardTemplate, type DeckId } from '@hitaru/core';
import { Text } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import type { ComponentType } from 'react';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { useServices } from '@/di/ServicesProvider';
import { BuildingExercise } from '@/features/building/BuildingExercise';
import { ListeningExercise } from '@/features/listening/ListeningExercise';
import { RelatingExercise } from '@/features/relating/RelatingExercise';
import { SpeakingExercise } from '@/features/speaking/SpeakingExercise';
import type { ExerciseProps } from '@/features/study/exercise';
import { FlashcardExercise } from '@/features/study/FlashcardExercise';
import { SessionDone } from '@/features/study/SessionDone';
import { StudyHeader } from '@/features/study/StudyHeader';
import { useStudySession } from '@/features/study/useStudySession';
import { WritingExercise } from '@/features/writing/WritingExercise';
import { MODE_LABELS } from '@/shared/labels';

const EXERCISES: Record<CardTemplate, ComponentType<ExerciseProps>> = {
  recognition: FlashcardExercise,
  recall: FlashcardExercise,
  writing: WritingExercise,
  speaking: SpeakingExercise,
  building: BuildingExercise,
  listening: ListeningExercise,
  relating: RelatingExercise,
};

export default function StudyScreen() {
  const params = useLocalSearchParams<{ mode?: string; deckId?: string }>();
  const mode: CardTemplate = CARD_TEMPLATES.find((m) => m === params.mode) ?? 'recognition';
  const session = useStudySession(mode, params.deckId as DeckId | undefined);
  const { handwriting } = useServices();
  const { item, intervals } = session;

  if (session.loading) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenStatus />
      </Screen>
    );
  }
  if (!item || !intervals) return <SessionDone answered={session.total} modeLabel={MODE_LABELS[mode]} error={session.error} />;

  // Nota que perdeu o conteúdo do modo (ex.: peças da frase) ainda pode ser revista como flashcard.
  const Exercise = supportsMode(item.note, mode, handwriting) ? EXERCISES[mode] : FlashcardExercise;
  const header = (
    <>
      <StudyHeader
        position={session.index + 1}
        total={session.total}
        badges={[item.deckTitle, item.card.srs.phase === 'new' ? 'Novo' : 'Revisão', MODE_LABELS[mode]]}
      />
      {session.error ? <Text color="accent">{session.error}</Text> : null}
    </>
  );
  // A chave zera o estado do exercício a cada card, inclusive quando o mesmo card volta.
  return <Exercise key={session.index} item={item} header={header} intervals={intervals} onRate={session.rate} />;
}
