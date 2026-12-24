import { examScore, type MockExamResult } from '@hitaru/core';
import { Button, ProgressBar, Reveal, Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { goBack } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { percent } from '@/shared/format';
import { SECTION_LABELS } from '@/shared/jlptLabels';

export function ExamResult({ result }: { result: MockExamResult }) {
  const styles = useStyles();
  return (
    <Screen edges={['top', 'bottom']} footer={<Button title="Concluir" size="lg" onPress={goBack} />}>
      <Text variant="title" accessibilityRole="header">
        Simulado {result.level}
      </Text>
      <Reveal motion="celebrate">
        <Text variant="display">{percent(examScore(result.scores))}</Text>
      </Reveal>
      <Surface style={styles.card}>
        {result.scores.map(({ section, correct, total }) => (
          <View key={section} style={styles.section}>
            <View style={styles.row}>
              <Text>{SECTION_LABELS[section].pt}</Text>
              <Text weight="semibold">
                {correct}/{total}
              </Text>
            </View>
            <ProgressBar label={SECTION_LABELS[section].pt} value={correct / total} from={0} tone="link" height={8} />
          </View>
        ))}
      </Surface>
      <Text variant="caption" color="textMuted">
        O simulado não muda o agendamento dos seus cards.
      </Text>
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(4) },
  section: { gap: t.spacing(1.5) },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
}));
