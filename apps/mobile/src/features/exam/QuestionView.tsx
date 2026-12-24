import type { ExamQuestion } from '@hitaru/core';
import { Surface, Text, dimOnPress, makeStyles } from '@hitaru/ui';
import { Pressable } from 'react-native';
import { useVoice } from '@/features/listening/useVoice';
import { VoiceControls } from '@/features/listening/VoiceControls';
import { QUESTION_LABELS, SECTION_LABELS } from '@/shared/jlptLabels';

interface QuestionViewProps {
  question: ExamQuestion;
  selected: number | null;
  onChoose: (option: number) => void;
}

/** Uma questão de múltipla escolha; a correção só aparece no fim, como na prova. */
export function QuestionView({ question, selected, onChoose }: QuestionViewProps) {
  const styles = useStyles();
  const { jp, pt } = SECTION_LABELS[question.section];
  return (
    <>
      <Text variant="caption" weight="semibold" color="link">
        {jp} · {pt}
      </Text>
      <Surface padding={24} style={styles.prompt}>
        {question.kind === 'heard-meaning' ? (
          <HeardPrompt key={question.prompt} text={question.prompt} />
        ) : (
          <Text variant="glyph" style={styles.center}>
            {question.prompt}
          </Text>
        )}
        {question.support ? (
          <Text color="textMuted" style={styles.center}>
            {question.support}
          </Text>
        ) : null}
      </Surface>
      <Text weight="semibold" accessibilityRole="header">
        {QUESTION_LABELS[question.kind]}
      </Text>
      {question.options.map((option, i) => (
        <Pressable
          key={option}
          accessibilityRole="radio"
          accessibilityState={{ checked: i === selected }}
          aria-checked={i === selected}
          onPress={() => onChoose(i)}
          style={dimOnPress([styles.option, i === selected && styles.selected])}
        >
          <Text color={i === selected ? 'onPrimarySoft' : 'text'} weight={i === selected ? 'bold' : undefined}>
            {i + 1}. {option}
          </Text>
        </Pressable>
      ))}
    </>
  );
}

function HeardPrompt({ text }: { text: string }) {
  return <VoiceControls voice={useVoice(text, true)} />;
}

const useStyles = makeStyles((t) => ({
  prompt: { gap: t.spacing(2), alignItems: 'center' },
  center: { textAlign: 'center' },
  option: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: t.spacing(4),
    paddingVertical: t.spacing(2.5),
    borderRadius: t.radii.md,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  selected: { backgroundColor: t.colors.primarySoft, borderColor: t.colors.link },
}));
