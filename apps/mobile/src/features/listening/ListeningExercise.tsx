import { spokenText } from '@hitaru/core';
import { Button, RatingBar, Surface, Text, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { Screen } from '@/components/Screen';
import { RATING_HINT, primaryKeys, ratingKeys } from '@/features/shortcuts/keys';
import { ShortcutHint } from '@/features/shortcuts/ShortcutHint';
import { useShortcuts } from '@/features/shortcuts/useShortcuts';
import type { ExerciseProps } from '@/features/study/exercise';
import { Answer } from '@/features/study/Flashcard';
import { useVoice } from './useVoice';
import { VoiceControls } from './VoiceControls';

/** Ouvir: o texto fica escondido até a pessoa dizer se entendeu. */
export function ListeningExercise({ item, header, intervals, onRate }: ExerciseProps) {
  const styles = useStyles();
  const [revealed, setRevealed] = useState(false);
  const voice = useVoice(spokenText(item.note.fields), true);
  const reveal = () => setRevealed(true);
  useShortcuts({
    ...(revealed ? ratingKeys(onRate) : primaryKeys(reveal)),
    R: voice.available ? () => void voice.play() : null,
    D: voice.available ? () => void voice.play(true) : null,
  });
  const footer = (
    <>
      {revealed ? (
        <RatingBar intervals={intervals} onRate={onRate} />
      ) : (
        <Button title="Mostrar resposta" size="lg" onPress={reveal} />
      )}
      <ShortcutHint text={`${revealed ? RATING_HINT : 'Espaço: mostrar resposta'} · R: ouvir · D: devagar`} />
    </>
  );
  return (
    <Screen edges={['top', 'bottom']} footer={footer}>
      {header}
      <Surface padding={24} style={styles.card}>
        <Text variant="caption" color="textMuted">
          O que você ouviu?
        </Text>
        <VoiceControls voice={voice} />
        {revealed ? <Answer item={item} /> : null}
      </Surface>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  card: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: t.spacing(4), borderRadius: t.radii.xl },
}));
