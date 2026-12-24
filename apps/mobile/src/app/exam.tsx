import { JLPT_LEVELS } from '@hitaru/core';
import { Button, IconButton, ProgressBar, Text, makeStyles } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { goBack } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { ExamResult } from '@/features/exam/ExamResult';
import { QuestionView } from '@/features/exam/QuestionView';
import { useExamShortcuts } from '@/features/exam/useExamShortcuts';
import { useMockExam } from '@/features/exam/useMockExam';
import { ShortcutHint } from '@/features/shortcuts/ShortcutHint';
import { formatClock } from '@/shared/format';

export default function ExamScreen() {
  const params = useLocalSearchParams<{ level?: string }>();
  const exam = useMockExam(JLPT_LEVELS.find((l) => l === params.level) ?? 'N5');
  const styles = useStyles();
  const { question, index, total, selected, error } = exam;
  useExamShortcuts(exam);

  if (exam.result) return <ExamResult result={exam.result} />;
  if (!question) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenStatus error={error} />
      </Screen>
    );
  }

  const last = index + 1 === total;
  const nextTitle = last ? 'Terminar' : selected === null ? 'Pular' : 'Próxima';
  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <>
          <View style={styles.row}>
            <View style={styles.grow}>
              <Button title="Anterior" variant="secondary" size="lg" disabled={index === 0} onPress={exam.back} />
            </View>
            <View style={styles.grow}>
              <Button title={nextTitle} size="lg" onPress={exam.next} />
            </View>
          </View>
          <ShortcutHint text={`1 a ${question.options.length}: escolher · ← →: mudar de questão`} />
        </>
      }
    >
      <View style={styles.row}>
        <IconButton icon="close" label="Sair do simulado" onPress={goBack} />
        <View style={styles.grow}>
          <ProgressBar label="Progresso do simulado" value={index / total} tone="link" />
        </View>
        <Text variant="label" color="textMuted">
          {index + 1}/{total} · {formatClock(exam.remainingMs)}
        </Text>
      </View>
      {error ? <Text color="accent">{error}</Text> : null}
      <QuestionView question={question} selected={selected} onChoose={exam.choose} />
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
  grow: { flex: 1 },
}));
