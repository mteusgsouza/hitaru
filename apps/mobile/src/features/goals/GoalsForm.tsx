import { INTERESTS, JLPT_LEVELS, type Interest } from '@hitaru/core';
import { Chip, Text, TextField, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { ChipGroup } from '@/components/ChipGroup';
import { DateField } from '@/components/DateField';
import { INTEREST_LABELS } from '@/shared/profileLabels';
import { maskCount, type GoalsDraft } from './goalsDraft';

const NONE = 'none';
const JLPT_OPTIONS = [
  { value: NONE, label: 'Nenhum' },
  ...JLPT_LEVELS.map((level) => ({ value: level, label: level })),
] as const;

interface GoalsFormProps {
  draft: GoalsDraft;
  onChange: (patch: Partial<GoalsDraft>) => void;
  onToggleInterest: (interest: Interest) => void;
  /** O que há de errado com a data da prova. */
  examError: string | null;
  now: Date;
}

export function GoalsForm({ draft, onChange, onToggleInterest, examError, now }: GoalsFormProps) {
  const styles = useStyles();
  return (
    <>
      <ChipGroup label="Passar no JLPT" options={JLPT_OPTIONS} value={draft.jlpt ?? NONE}
        onChange={(value) => onChange({ jlpt: value === NONE ? null : value })} />
      {draft.jlpt ? (
        <DateField label="Data da prova (opcional)" value={draft.examDate} onChange={(examDate) => onChange({ examDate })}
          error={examError} hint="Costuma ser no primeiro domingo de julho e de dezembro." now={now} />
      ) : null}
      <TextField label="Quantos kanji quero saber escrever (opcional)" placeholder="Ex.: 300" value={draft.kanjiTarget}
        onChangeText={(text) => onChange({ kanjiTarget: maskCount(text) })} keyboardType="number-pad"
        hint="Para comparar: o N5 usa uns 100 kanji, e o N4, uns 300." />
      <View style={styles.group}>
        <Text variant="caption" weight="semibold" color="textMuted">
          Também quero
        </Text>
        <View style={styles.chips}>
          {INTERESTS.map((interest) => (
            <Chip key={interest} label={INTEREST_LABELS[interest]} selected={draft.interests.includes(interest)}
              onPress={() => onToggleInterest(interest)} />
          ))}
        </View>
      </View>
      <Text variant="caption" color="textMuted">
        A meta de minutos de imersão por semana fica no Diário e em Configurações.
      </Text>
    </>
  );
}

const useStyles = makeStyles((t) => ({
  group: { gap: t.spacing(1.5) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
}));
