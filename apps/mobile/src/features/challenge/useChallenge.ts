import type { ImmersionSettings } from '@hitaru/core';
import { useCallback } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

export function useChallenge() {
  const { getWeeklyChallenge, submitChallengeSentence, setImmersionSettings } = useServices();
  const load = useCallback(() => getWeeklyChallenge.execute(), [getWeeklyChallenge]);
  const { data: view, error, reload } = useAsyncData(load);
  const action = useAction({ overlap: true });

  const configure = (patch: Partial<ImmersionSettings>) =>
    action.run(async () => {
      await setImmersionSettings.execute(patch);
      await reload();
    });

  return { view, error: action.error ?? error, configure, submitter: submitChallengeSentence, reload };
}

export type ChallengeState = ReturnType<typeof useChallenge>;
