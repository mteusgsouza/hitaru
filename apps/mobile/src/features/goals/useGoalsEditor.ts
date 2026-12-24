import type { Interest } from '@hitaru/core';
import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { errorMessage } from '@/shared/useAsyncData';
import { draftOf, examDateProblem, goalsOf, type GoalsDraft } from './goalsDraft';

/** Carrega os objetivos uma vez (para não sobrescrever o que está sendo digitado) e salva. */
export function useGoalsEditor(onSaved: () => void) {
  const { getProfileSummary, setGoals, clock } = useServices();
  const [now] = useState(() => clock.now());
  const [draft, setDraft] = useState<GoalsDraft | null>(null);
  /** A data que já estava salva: se a prova passou, ela não impede de mudar o resto. */
  const [savedDate, setSavedDate] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);
  const { run, error, busy } = useAction();

  useEffect(() => {
    let active = true;
    const show = (loaded: GoalsDraft) => {
      setDraft(loaded);
      setSavedDate(loaded.examDate);
    };
    getProfileSummary.execute().then(
      (summary) => active && show(draftOf(summary.goals.map((g) => g.goal))),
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

  const examError = draft?.jlpt && draft.examDate !== savedDate ? examDateProblem(draft.examDate, now) : null;

  const save = async () => {
    if (!draft) return;
    // Sair do campo mostra o que há de errado com uma data pela metade.
    Keyboard.dismiss();
    const saved = await run(async () => {
      if (examError) throw new Error('Confira a data da prova.');
      await setGoals.execute(goalsOf(draft));
      return true;
    });
    if (saved) onSaved();
  };

  return { draft, change, toggleInterest, save, examError, now, error: error ?? loadError, busy };
}
