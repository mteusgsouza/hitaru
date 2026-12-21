import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage, useAsyncData } from '@/shared/useAsyncData';
import { planFromDraft, REMIND_BEFORE_MINUTES, type PlanDraft } from './planDraft';

/** Segunda a domingo da semana de `today`. */
export function weekOf(today: Date): Date[] {
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    return day;
  });
}

export function useAgenda() {
  const { getAgenda, getDeckOverviews, scheduleTraining, ids, clock } = useServices();
  const [day, setDay] = useState(() => clock.now());
  const [remindChoice, setRemindChoice] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [agenda, overviews] = await Promise.all([getAgenda.execute(day), getDeckOverviews.execute()]);
    return { agenda, decks: overviews.map((o) => o.deck) };
  }, [getAgenda, getDeckOverviews, day]);
  const { data, error, reload } = useAsyncData(load);

  const plans = data?.agenda.plans ?? [];
  const remind = plans.length > 0 ? plans.some((p) => p.remindBeforeMinutes !== null) : remindChoice;

  const addPlan = async (draft: PlanDraft) => {
    try {
      await scheduleTraining.execute(planFromDraft(draft, ids.next(), remind));
      setSaveError(null);
      await reload();
      return true;
    } catch (e) {
      setSaveError(errorMessage(e));
      return false;
    }
  };

  const setRemind = async (on: boolean) => {
    setRemindChoice(on);
    const remindBeforeMinutes = on ? REMIND_BEFORE_MINUTES : null;
    for (const plan of plans) await scheduleTraining.execute({ ...plan, remindBeforeMinutes });
    await reload();
  };

  return {
    week: weekOf(clock.now()),
    day,
    setDay,
    sessions: data?.agenda.sessions ?? null,
    plans,
    decks: data?.decks ?? [],
    remind,
    setRemind,
    addPlan,
    error: saveError ?? error,
  };
}
