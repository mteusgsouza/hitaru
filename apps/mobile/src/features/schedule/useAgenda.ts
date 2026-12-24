import { weekOf } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage, useAsyncData } from '@/shared/useAsyncData';
import { planFromDraft, remindsOf, withReminder, type PlanDraft } from './planDraft';

/** O que a tela mostra enquanto carrega. */
const LOADING = { agenda: { plans: [], sessions: null }, decks: [], challenges: false };

export function useAgenda() {
  const { getAgenda, getDeckOverviews, getWeeklyChallenge, scheduleTraining, ids, clock } = useServices();
  const [day, setDay] = useState(() => clock.now());
  const [remindChoice, setRemindChoice] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [agenda, overviews, { settings }] = await Promise.all([
      getAgenda.execute(day),
      getDeckOverviews.execute(),
      getWeeklyChallenge.execute(),
    ]);
    return { agenda, decks: overviews.map((o) => o.deck), challenges: settings.challengesEnabled };
  }, [getAgenda, getDeckOverviews, getWeeklyChallenge, day]);
  const { data, error, reload } = useAsyncData(load);

  const { agenda, decks, challenges } = data ?? LOADING;
  const plans = agenda.plans;
  const remind = plans.length > 0 ? remindsOf(plans) : remindChoice;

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
    await scheduleTraining.execute(...withReminder(plans, on));
    await reload();
  };

  return {
    week: weekOf(clock.now()),
    day,
    setDay,
    sessions: agenda.sessions,
    plans,
    decks,
    remind,
    setRemind,
    challenges,
    addPlan,
    error: saveError ?? error,
  };
}
