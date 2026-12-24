import { INTERESTS, JLPT_LEVELS, type Interest } from '@hitaru/core';
import { Chip, Text, TextField, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { ChipGroup } from '@/components/ChipGroup';
import { INTEREST_LABELS } from '@/shared/profileLabels';
import type { GoalsDraft } from './goalsDraft';

const NONE = 'none';
const JLPT_OPTIONS = [
  { value: NONE, label: 'Nenhum' },
  ...JLPT_LEVELS.map((level) => ({ value: level, label: level })),
] as const;

interface GoalsFormProps {
  draft: GoalsDraft;
  onChange: (patch: Partial<GoalsDraft>) => void;
  onToggleInterest: (interest: Interest) => void;
}

export function GoalsForm({ draft, onChange, onToggleInterest }: GoalsFormProps) {
  const styles = useStyles();
  return (
    <>
      <ChipGroup label="Passar no JLPT" options={JLPT_OPTIONS} value={draft.jlpt ?? NONE}
        onChange={(value) => onChange({ jlpt: value === NONE ? null : value })} />
      {draft.jlpt ? (
        <TextField label="Data da prova (opcional)" placeholder="MM/AAAA" value={draft.examDate}
          onChangeText={(examDate) => onChange({ examDate })} keyboardType="numbers-and-punctuation" />
      ) : null}
      <TextField label="Kanji que quero escrever (opcional)" placeholder="300" value={draft.kanjiTarget}
        onChangeText={(kanjiTarget) => onChange({ kanjiTarget })} keyboardType="number-pad" />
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
