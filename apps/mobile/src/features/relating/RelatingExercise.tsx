import { relationOf, relationRating, type RelatedWord, type RelationExercise } from '@hitaru/core';
import { Button, Reveal, Surface, Text, makeStyles } from '@hitaru/ui';
import { useMemo } from 'react';
import { View } from 'react-native';
import { FeedbackBox } from '@/components/FeedbackBox';
import { Screen } from '@/components/Screen';
import { numberKeys, primaryKeys } from '@/features/shortcuts/keys';
import { ShortcutHint } from '@/features/shortcuts/ShortcutHint';
import { useShortcuts } from '@/features/shortcuts/useShortcuts';
import type { ExerciseProps } from '@/features/study/exercise';
import { Expression } from '@/features/study/Flashcard';
import { gradeText, questionText } from './relatingTexts';
import { useRelating } from './useRelating';
import { WordOption, type OptionState } from './WordOption';

/** Relacionar: achar os sinônimos, os opostos ou a palavra que anda junto. */
export function RelatingExercise(props: ExerciseProps) {
  const exercise = useMemo(() => relationOf(props.item.note.fields), [props.item.note]);
  return exercise ? <Chooser {...props} exercise={exercise} /> : null;
}

function Chooser({ item, header, onRate, exercise }: ExerciseProps & { exercise: RelationExercise }) {
  const styles = useStyles();
  const { options, picked, grade, toggle, verify } = useRelating(exercise);

  const stateOf = (word: RelatedWord): OptionState => {
    const chosen = picked.includes(word);
    if (!grade) return chosen ? 'picked' : 'idle';
    if (exercise.right.includes(word)) return chosen ? 'right' : 'missed';
    return chosen ? 'mistaken' : 'other';
  };
  const primary = grade ? () => onRate(relationRating(grade)) : picked.length > 0 ? verify : null;
  useShortcuts({ ...numberKeys(grade ? [] : options, toggle), ...primaryKeys(primary) });

  const footer = (
    <>
      <Button title={grade ? 'Continuar' : 'Verificar'} size="lg" disabled={!primary} onPress={primary ?? undefined} />
      <ShortcutHint text={grade ? 'Enter: continuar' : `1 a ${options.length}: escolher · Enter: verificar`} />
    </>
  );

  return (
    <Screen edges={['top', 'bottom']} footer={footer}>
      {header}
      <Prompt item={item} exercise={exercise} revealed={grade !== null} />
      <Text weight="semibold" accessibilityRole="header">
        {questionText(exercise)}
      </Text>
      <View style={styles.options}>
        {options.map((word) => (
          <WordOption key={word.expression} word={word} state={stateOf(word)} single={exercise.right.length === 1}
            onPress={() => toggle(word)} />
        ))}
      </View>
      {grade ? <FeedbackBox tone={grade.correct ? 'success' : 'error'} {...gradeText(grade, exercise)} /> : null}
    </Screen>
  );
}

interface PromptProps extends Pick<ExerciseProps, 'item'> {
  exercise: RelationExercise;
  revealed: boolean;
}

/** A frase com lacuna precisa do significado para ter uma resposta só; numa palavra solta, ele a entregaria. */
function Prompt({ item, exercise: { prompt }, revealed }: PromptProps) {
  const styles = useStyles();
  const { expression, reading, meaning } = item.note.fields;
  return (
    <Surface padding={24} style={styles.prompt}>
      <Expression text={revealed ? expression : (prompt ?? expression)} />
      {revealed ? (
        <Reveal>
          <Text variant="glyph" color="textMuted" style={styles.center}>
            {reading}
          </Text>
        </Reveal>
      ) : null}
      {revealed || prompt ? <Text style={styles.center}>{meaning}</Text> : null}
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  prompt: { alignItems: 'center', gap: t.spacing(2) },
  center: { textAlign: 'center' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2.5) },
}));
