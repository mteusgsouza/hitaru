import type { Interest } from '@hitaru/core';
import { useEffect, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { errorMessage } from '@/shared/useAsyncData';
import { draftOf, goalsOf, type GoalsDraft } from './goalsDraft';

/** Carrega os objetivos uma vez (para não sobrescrever o que está sendo digitado) e salva. */
export function useGoalsEditor(onSaved: () => void) {
  const { getProfileSummary, setGoals } = useServices();
  const [draft, setDraft] = useState<GoalsDraft | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { run, error, busy } = useAction();

  useEffect(() => {
    let active = true;
    getProfileSummary.execute().then(
      (summary) => active && setDraft(draftOf(summary.goals.map((g) => g.goal))),
      (e: unknown) => active && setLoadError(errorMessage(e)),
    );
    return () => {
      active = false;
    };
  }, [getProfileSummary]);

  const change = (patch: Partial<GoalsDraft>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  const toggleInterest = (interest: Interest) =>
    setDraft((d) => {
      if (!d) return d;
      const has = d.interests.includes(interest);
      return { ...d, interests: has ? d.interests.filter((i) => i !== interest) : [...d.interests, interest] };
    });

  const save = async () => {
    if (!draft) return;
    const saved = await run(() => setGoals.execute(goalsOf(draft)).then(() => true));
    if (saved) onSaved();
  };

  return { draft, change, toggleInterest, save, error: error ?? loadError, busy };
}
