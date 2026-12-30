import { weekOf, type TrainingPlanId } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';
import { planFromDraft, remindsOf, withReminder, type PlanDraft } from './planDraft';

/** O que a tela mostra enquanto carrega. */
const LOADING = { agenda: { plans: [], sessions: null }, decks: [], challenges: false };

export function useAgenda() {
  const { getAgenda, getDeckOverviews, getWeeklyChallenge, scheduleTraining, deleteTraining, ids, clock } = useServices();
  const [day, setDay] = useState(() => clock.now());
  const [remindChoice, setRemindChoice] = useState(true);
  const action = useAction();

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

  /** Devolve true quando deu certo, já com a tela atualizada. */
  const change = async (work: () => Promise<void>) =>
    (await action.run(async () => {
      await work();
      await reload();
      return true;
    })) ?? false;

  /** Treino novo ou, com `id`, mudança num que já existe. */
  const savePlan = (draft: PlanDraft, id: string = ids.next()) =>
    change(async () => scheduleTraining.execute(planFromDraft(draft, id, remind)));

  const setRemind = (on: boolean) => {
    setRemindChoice(on);
    return change(() => scheduleTraining.execute(...withReminder(plans, on)));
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
    savePlan,
    removePlan: (id: TrainingPlanId) => change(() => deleteTraining.execute(id)),
    busy: action.busy,
    error: action.error ?? error,
    clearError: action.clearError,
  };
}
