import { SKIPPED_ONBOARDING, type DeclaredLevel, type GoalChoice, type OnboardingAnswers } from '@hitaru/core';
import { useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';

type Step = 'account' | 'level' | 'goals';

export function useOnboarding(onDone: () => void) {
  const { completeOnboarding, getLearnerProfile, hasAccounts } = useServices();
  const { run, error, busy } = useAction();
  const [index, setIndex] = useState(0);
  /** Depois de entrar, voltar ao passo da conta não faz sentido. */
  const [entered, setEntered] = useState(false);
  const [level, setLevel] = useState<DeclaredLevel | null>(null);
  const [choices, setChoices] = useState<GoalChoice[]>([]);
  const [dailyMinutes, setDailyMinutes] = useState<number | null>(null);

  const steps: Step[] = hasAccounts ? ['account', 'level', 'goals'] : ['level', 'goals'];
  const step = steps[index] ?? 'goals';
  const canGoBack = index > 0 && !(entered && step === 'level');

  const toggle = (choice: GoalChoice) =>
    setChoices((all) => (all.includes(choice) ? all.filter((c) => c !== choice) : [...all, choice]));

  const save = async (answers: OnboardingAnswers) => {
    const saved = await run(() => completeOnboarding.execute(answers).then(() => true));
    if (saved) onDone();
  };

  /** Quem já tinha conta traz as respostas dela: não pergunta de novo. */
  const signedIn = async () => {
    if (await getLearnerProfile.execute()) return onDone();
    setEntered(true);
    setIndex(1);
  };

  return {
    step, level, choices, dailyMinutes, error, busy,
    position: index + 1,
    total: steps.length,
    setLevel, toggle, setDailyMinutes, signedIn,
    next: () => setIndex(index + 1),
    back: canGoBack ? () => setIndex(index - 1) : null,
    finish: () => save({ level, choices, dailyMinutes }),
    skip: () => save(SKIPPED_ONBOARDING),
  };
}

export type OnboardingState = ReturnType<typeof useOnboarding>;
