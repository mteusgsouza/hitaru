import { useCallback } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';
import { remindsOf, withReminder } from './planDraft';

/** O lembrete dos treinos fora da Agenda; `remind` é null enquanto não há treinos. */
export function useTrainingReminder() {
  const { getAgenda, scheduleTraining } = useServices();
  const load = useCallback(() => getAgenda.execute(), [getAgenda]);
  const { data, reload } = useAsyncData(load);
  const plans = data?.plans ?? [];

  const setRemind = async (on: boolean) => {
    await scheduleTraining.execute(...withReminder(plans, on));
    await reload();
  };

  return { remind: plans.length > 0 ? remindsOf(plans) : null, setRemind };
}
