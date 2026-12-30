import { useCallback } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

export function useDiary() {
  const { getWeeklyImmersion, getWeeklyChallenge, setImmersionSettings, clock } = useServices();
  const load = useCallback(async () => {
    const [week, challenge] = await Promise.all([getWeeklyImmersion.execute(), getWeeklyChallenge.execute()]);
    return { week, challenge, now: clock.now() };
  }, [getWeeklyImmersion, getWeeklyChallenge, clock]);
  const { data, error, reload } = useAsyncData(load);
  const action = useAction({ overlap: true });

  const setGoal = (weeklyGoalMinutes: number) =>
    action.run(async () => {
      await setImmersionSettings.execute({ weeklyGoalMinutes });
      await reload();
    });

  return { data, error: action.error ?? error, setGoal };
}
