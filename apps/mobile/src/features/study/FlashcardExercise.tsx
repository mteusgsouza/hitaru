import { Button, RatingBar } from '@hitaru/ui';
import { useState } from 'react';
import { Screen } from '@/components/Screen';
import type { ExerciseProps } from './exercise';
import { Flashcard } from './Flashcard';

/** Reconhecer e Lembrar: vira o card e se avalia. */
export function FlashcardExercise({ item, header, intervals, onRate }: ExerciseProps) {
  const [revealed, setRevealed] = useState(false);
  const reveal = () => setRevealed(true);
  const actions = revealed ? (
    <RatingBar intervals={intervals} onRate={onRate} />
  ) : (
    <Button title="Mostrar resposta" size="lg" onPress={reveal} />
  );
  return (
    <Screen edges={['top', 'bottom']} footer={actions}>
      {header}
      <Flashcard item={item} revealed={revealed} onReveal={reveal} />
    </Screen>
  );
}
