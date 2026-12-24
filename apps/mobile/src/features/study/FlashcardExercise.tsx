import { Button, RatingBar } from '@hitaru/ui';
import { useState } from 'react';
import { Screen } from '@/components/Screen';
import { RATING_HINT, primaryKeys, ratingKeys } from '@/features/shortcuts/keys';
import { ShortcutHint } from '@/features/shortcuts/ShortcutHint';
import { useShortcuts } from '@/features/shortcuts/useShortcuts';
import type { ExerciseProps } from './exercise';
import { Flashcard } from './Flashcard';

/** Reconhecer e Lembrar: vira o card e se avalia. */
export function FlashcardExercise({ item, header, intervals, onRate }: ExerciseProps) {
  const [revealed, setRevealed] = useState(false);
  const reveal = () => setRevealed(true);
  useShortcuts(revealed ? ratingKeys(onRate) : primaryKeys(reveal));
  const actions = revealed ? (
    <RatingBar intervals={intervals} onRate={onRate} />
  ) : (
    <Button title="Mostrar resposta" size="lg" onPress={reveal} />
  );
  const footer = (
    <>
      {actions}
      <ShortcutHint text={revealed ? RATING_HINT : 'Espaço: mostrar resposta · Esc: sair'} />
    </>
  );
  return (
    <Screen edges={['top', 'bottom']} footer={footer}>
      {header}
      <Flashcard item={item} revealed={revealed} onReveal={reveal} />
    </Screen>
  );
}
