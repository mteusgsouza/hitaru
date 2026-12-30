import { Text } from '@hitaru/ui';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { ChallengeBlock } from '@/features/challenge/ChallengeBlock';
import { ChallengeSettings } from '@/features/challenge/ChallengeSettings';
import { useChallenge } from '@/features/challenge/useChallenge';
import { WordsCard } from '@/features/challenge/WordsCard';

export default function ChallengeScreen() {
  const state = useChallenge();
  const { view, error } = state;
  const writing = view?.items.some((i) => i.challenge.type === 'sentences');

  return (
    <Screen edges={['top', 'bottom']}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        Desafios da semana
      </Text>
      <Text variant="caption" color="textMuted">
        Desafios novos toda segunda
      </Text>
      {view && error ? <Text color="accent">{error}</Text> : null}
      {view ? null : <ScreenStatus error={error} />}
      {view && writing ? <WordsCard view={view} /> : null}
      {view?.items.map((item) => (
        <ChallengeBlock key={item.challenge.position} state={state} view={view} item={item} />
      ))}
      {view ? <ChallengeSettings settings={view.settings} onChange={state.configure} /> : null}
    </Screen>
  );
}
