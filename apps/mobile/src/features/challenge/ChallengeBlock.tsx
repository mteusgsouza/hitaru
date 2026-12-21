import type { ChallengeItem, ChallengeView } from '@hitaru/core';
import { Button, ProgressBar, Surface, Text, makeStyles } from '@hitaru/ui';
import { router } from 'expo-router';
import { plural } from '@/shared/format';
import { challengeProgress, challengeTitle } from './prompts';
import { SentenceWriter } from './SentenceWriter';
import type { ChallengeState } from './useChallenge';

interface ChallengeBlockProps {
  state: ChallengeState;
  view: ChallengeView;
  item: ChallengeItem;
}

/** Um desafio da semana, com o que falta para concluí-lo. */
export function ChallengeBlock({ state, view, item }: ChallengeBlockProps) {
  const styles = useStyles();
  const { challenge, completed } = item;
  const cards = challenge.type === 'extraCards';

  return (
    <Surface style={styles.block}>
      <Text variant="caption" weight="semibold" color={completed ? 'success' : 'textMuted'}>
        Desafio {challenge.position + 1} · {challengeProgress(view, item)}
      </Text>
      <Text variant="heading">{challengeTitle(view, challenge)}</Text>
      {challenge.sentences.map((sentence, i) => (
        <Text key={i} variant="glyph" color="success" style={styles.japanese}>
          {sentence.text}
        </Text>
      ))}
      {cards ? (
        <>
          <Text variant="caption" color="textMuted">
            {plural(view.cardsDone, 'resposta', 'respostas')} nesta semana
          </Text>
          <ProgressBar label="Progresso do desafio" value={view.cardsDone / view.targets.cards} />
          {completed ? null : <Button title="Estudar agora" variant="secondary" onPress={() => router.navigate('/')} />}
        </>
      ) : null}
      {!cards && !completed ? (
        <SentenceWriter state={state} position={challenge.position} number={challenge.sentences.length + 1} />
      ) : null}
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  block: { gap: t.spacing(2.5) },
  japanese: { fontSize: 16, lineHeight: 26 },
}));
