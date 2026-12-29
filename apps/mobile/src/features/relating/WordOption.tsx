import type { RelatedWord } from '@hitaru/core';
import { Icon, PressableScale, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';

export type OptionState = 'idle' | 'picked' | 'right' | 'missed' | 'mistaken' | 'other';

interface WordOptionProps {
  word: RelatedWord;
  state: OptionState;
  /** Só uma resposta: a escolha é única. */
  single: boolean;
  onPress: () => void;
}

const BEFORE: OptionState[] = ['idle', 'picked'];
const CHOSEN: OptionState[] = ['picked', 'right', 'mistaken'];
const RESULT: Partial<Record<OptionState, string>> = { right: 'certa', missed: 'faltou esta', mistaken: 'errada' };

/** Uma alternativa; depois da correção, mostra também o significado. */
export function WordOption({ word: { expression, reading, meaning }, state, single, onPress }: WordOptionProps) {
  const styles = useStyles();
  const graded = !BEFORE.includes(state);
  const checked = CHOSEN.includes(state);
  const result = RESULT[state];
  return (
    <PressableScale
      accessibilityRole={single ? 'radio' : 'checkbox'}
      accessibilityLabel={[expression, graded && meaning, result].filter(Boolean).join(', ')}
      accessibilityState={{ checked, disabled: graded }}
      aria-checked={checked}
      disabled={graded}
      onPress={onPress}
      style={styles.cell}
      faceStyle={[styles.face, styles[state]]}
    >
      <Text variant="glyph" style={styles.center}>
        {expression}
      </Text>
      {reading === expression ? null : (
        <Text variant="caption" color="textMuted" style={styles.center}>
          {reading}
        </Text>
      )}
      {graded ? (
        <Text variant="caption" style={styles.center}>
          {meaning}
        </Text>
      ) : null}
      {result ? <Mark wrong={state === 'mistaken'} /> : null}
    </PressableScale>
  );
}

function Mark({ wrong }: { wrong: boolean }) {
  const styles = useStyles();
  return (
    <View style={styles.mark}>
      <Icon name={wrong ? 'close' : 'check'} size={16} color={wrong ? 'accent' : 'success'} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  // Duas por linha, com espaço para a leitura e o significado.
  cell: { flexGrow: 1, flexBasis: '45%' },
  face: {
    // Lado a lado, as duas ficam da altura da maior.
    flexGrow: 1,
    minHeight: 76,
    padding: t.spacing(3),
    gap: t.spacing(0.5),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radii.md,
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: t.colors.borderStrong,
    backgroundColor: t.colors.surface,
  },
  idle: {},
  other: {},
  picked: { backgroundColor: t.colors.primarySoft, borderColor: t.colors.link },
  right: { backgroundColor: t.colors.successSoft, borderColor: t.colors.success },
  missed: { borderColor: t.colors.success, borderStyle: 'dashed' },
  mistaken: { backgroundColor: t.colors.accentSoft, borderColor: t.colors.accent },
  center: { textAlign: 'center' },
  mark: { position: 'absolute', top: t.spacing(2), right: t.spacing(2) },
}));
