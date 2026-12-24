import { buildingRating, sentenceOf, type SentenceExercise, type Tile } from '@hitaru/core';
import { Button, PressableScale, Reveal, Text, makeStyles } from '@hitaru/ui';
import { useMemo } from 'react';
import { View } from 'react-native';
import { FeedbackBox } from '@/components/FeedbackBox';
import { Screen } from '@/components/Screen';
import { numberKeys, primaryKeys } from '@/features/shortcuts/keys';
import { ShortcutHint } from '@/features/shortcuts/ShortcutHint';
import { useShortcuts } from '@/features/shortcuts/useShortcuts';
import type { ExerciseProps } from '@/features/study/exercise';
import { hintText } from './hintText';
import { useBuilding } from './useBuilding';

export function BuildingExercise(props: ExerciseProps) {
  const exercise = useMemo(() => sentenceOf(props.item.note.fields), [props.item.note]);
  return exercise ? <Builder {...props} exercise={exercise} /> : null;
}

function Builder({ item, header, onRate, exercise }: ExerciseProps & { exercise: SentenceExercise }) {
  const styles = useStyles();
  const { tiles, picked, grade, mistakes, isUsed, toggle, verify, retry } = useBuilding(exercise);

  const primary = !grade
    ? { title: 'Verificar', run: verify, disabled: picked.length === 0 }
    : grade.correct
      ? { title: 'Continuar', run: () => onRate(buildingRating(mistakes)), disabled: false }
      : { title: 'Tentar de novo', run: retry, disabled: false };
  const last = picked.at(-1);
  useShortcuts({
    ...numberKeys(tiles, (tile) => !isUsed(tile) && toggle(tile)),
    ...primaryKeys(primary.disabled ? null : primary.run),
    Backspace: last ? () => toggle(last) : null,
  });

  const footer = (
    <>
      <Button title={primary.title} size="lg" disabled={primary.disabled} onPress={primary.run} />
      <ShortcutHint text={grade ? `Enter: ${primary.title.toLowerCase()}` : HINT} />
    </>
  );

  return (
    <Screen edges={['top', 'bottom']} footer={footer}>
      {header}
      <Text variant="caption" weight="semibold" color="textMuted">
        Monte a frase em japonês
      </Text>
      <Text variant="title" accessibilityRole="header">
        {item.note.fields.meaning}
      </Text>
      <View style={styles.answer}>
        {picked.map((tile) => (
          <Reveal key={tile.id} motion="pop">
            <TileButton tile={tile} label={`Remover ${tile.text}`} right={grade?.correct} onPress={() => toggle(tile)} />
          </Reveal>
        ))}
      </View>
      <View style={styles.bank}>
        {tiles.map((tile) => (
          <TileButton key={tile.id} tile={tile} label={tile.text} used={isUsed(tile)} onPress={() => toggle(tile)} />
        ))}
      </View>
      {grade?.correct ? <FeedbackBox tone="success" title="Correto!" message={alsoRight(grade.alternatives)} /> : null}
      {grade && !grade.correct ? <FeedbackBox tone="error" title="Quase" message={hintText(grade.hint)} /> : null}
    </Screen>
  );
}

const HINT = '1 a 9: escolher a peça · Backspace: tirar a última · Enter: verificar';

const alsoRight = (alternatives: string[]) =>
  alternatives.length > 0 ? `Também vale: ${alternatives.join(' ou ')}` : undefined;

interface TileButtonProps {
  tile: Tile;
  label: string;
  /** Já está na frase: fica só o lugar vazio no banco. */
  used?: boolean;
  right?: boolean;
  onPress: () => void;
}

function TileButton({ tile, label, used, right, onPress }: TileButtonProps) {
  const styles = useStyles();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!used }}
      disabled={used}
      onPress={onPress}
      faceStyle={[styles.tile, right && styles.right, used && styles.used]}
    >
      <Text variant="glyph" style={used && styles.hidden}>
        {tile.text}
      </Text>
    </PressableScale>
  );
}

const useStyles = makeStyles((t) => ({
  answer: {
    minHeight: 124,
    paddingVertical: t.spacing(2.5),
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: t.colors.border,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    gap: t.spacing(2),
  },
  bank: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: t.spacing(2) },
  tile: {
    minHeight: 48,
    minWidth: 48,
    paddingHorizontal: t.spacing(3.5),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radii.sm,
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: t.colors.borderStrong,
    backgroundColor: t.colors.surface,
  },
  right: { backgroundColor: t.colors.successSoft, borderColor: t.colors.success },
  used: { backgroundColor: t.colors.surfaceMuted, borderColor: t.colors.surfaceMuted },
  hidden: { opacity: 0 },
}));
