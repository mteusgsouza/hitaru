import type { NoteFields, SpeechFailure } from '@hitaru/core';
import { Button, Icon, PressableScale, RatingBar, Reveal, Surface, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { FeedbackBox } from '@/components/FeedbackBox';
import { Screen } from '@/components/Screen';
import { RATING_HINT, primaryKeys, ratingKeys } from '@/features/shortcuts/keys';
import { ShortcutHint } from '@/features/shortcuts/ShortcutHint';
import { useShortcuts } from '@/features/shortcuts/useShortcuts';
import type { ExerciseProps } from '@/features/study/exercise';
import { useSpeaking } from './useSpeaking';

type Speaking = ReturnType<typeof useSpeaking>;

const FAILURES: Record<SpeechFailure, string> = {
  denied: 'Permita o microfone nas configurações para responder falando.',
  unavailable: 'O reconhecimento de fala em japonês não está disponível aqui.',
  silence: 'Não ouvi nada. Toque no microfone e tente de novo.',
  failed: 'Não deu para reconhecer agora. Tente de novo.',
};

export function SpeakingExercise({ item, header, intervals, onRate }: ExerciseProps) {
  const styles = useStyles();
  const { fields } = item.note;
  const speaking = useSpeaking(fields);
  const { answered, available } = speaking;
  useShortcuts({
    ...(answered ? ratingKeys(onRate) : primaryKeys(speaking.reveal)),
    M: available ? speaking.toggleMic : null,
  });
  const revealHint = available ? 'M: falar · Espaço: mostrar resposta' : 'Espaço: mostrar resposta';

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <>
          {answered ? (
            <RatingBar intervals={intervals} onRate={onRate} />
          ) : (
            <Button title="Mostrar resposta" variant="secondary" size="lg" onPress={speaking.reveal} />
          )}
          <ShortcutHint text={answered ? RATING_HINT : revealHint} />
        </>
      }
    >
      {header}
      <Surface padding={24} style={styles.card}>
        <Text variant="caption" color="textMuted">
          Diga em japonês
        </Text>
        <Text variant="title" accessibilityRole="header" style={styles.center}>
          {fields.meaning}
        </Text>
        <Result speaking={speaking} fields={fields} />
      </Surface>
      {available ? (
        <Microphone speaking={speaking} />
      ) : (
        <Text variant="caption" color="textMuted" style={styles.center}>
          {FAILURES.unavailable} Diga em voz alta e confira a resposta.
        </Text>
      )}
    </Screen>
  );
}

function Result({ speaking, fields }: { speaking: Speaking; fields: NoteFields }) {
  const styles = useStyles();
  const { listening, grade, failure, answered } = speaking;
  if (listening) return <Text color="textMuted">Ouvindo… fale agora</Text>;
  return (
    <>
      {grade ? (
        <>
          <Text variant="caption" weight="semibold" color="textMuted">
            VOCÊ DISSE
          </Text>
          <Text variant="glyph" style={styles.center}>
            {grade.heard}
          </Text>
          {grade.match ? (
            <FeedbackBox tone="success" title={grade.match === 'reading' ? 'Correto · leitura confere' : 'Correto'} />
          ) : (
            <FeedbackBox tone="error" title="Ainda não" message={answered ? undefined : 'Tente de novo ou veja a resposta.'} />
          )}
        </>
      ) : null}
      {failure ? <FeedbackBox tone="error" message={FAILURES[failure]} /> : null}
      {answered ? (
        <Reveal style={styles.answer}>
          <Text variant="kanji" style={[styles.center, styles.expression]}>
            {fields.expression}
          </Text>
          <Text variant="glyph" color="textMuted" style={styles.center}>
            {fields.reading}
          </Text>
        </Reveal>
      ) : null}
    </>
  );
}

function Microphone({ speaking }: { speaking: Speaking }) {
  const styles = useStyles();
  const { listening, grade, failure, toggleMic } = speaking;
  const idle = grade || failure ? 'Toque para tentar de novo' : 'Toque e fale';
  return (
    <View style={styles.micArea}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={listening ? 'Parar gravação' : 'Começar a falar'}
        onPress={toggleMic}
        faceStyle={[styles.mic, listening && styles.listening]}
      >
        <Icon name="mic" size={34} color={listening ? 'onAccent' : 'onPrimary'} />
      </PressableScale>
      <Text variant="caption" color="textMuted">
        {listening ? 'Toque para parar' : idle}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  card: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: t.spacing(3.5), borderRadius: t.radii.xl },
  center: { textAlign: 'center' },
  answer: { alignSelf: 'stretch', gap: t.spacing(2), paddingTop: t.spacing(3), borderTopWidth: 1, borderTopColor: t.colors.border },
  expression: { fontSize: 34, lineHeight: 48 },
  micArea: { alignItems: 'center', gap: t.spacing(2.5) },
  mic: {
    width: 84,
    height: 84,
    borderRadius: t.radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
    borderWidth: 6,
    borderColor: t.colors.background,
  },
  listening: { backgroundColor: t.colors.accent, borderColor: t.colors.accentSoft },
}));
