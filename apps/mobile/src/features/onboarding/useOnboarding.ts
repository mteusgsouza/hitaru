import { SKIPPED_ONBOARDING, type DeclaredLevel, type GoalChoice, type OnboardingAnswers } from '@hitaru/core';
import { useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';

const STEPS = ['level', 'goals'] as const;

export function useOnboarding(onDone: () => void) {
  const { completeOnboarding } = useServices();
  const { run, error, busy } = useAction();
  const [index, setIndex] = useState(0);
  const [level, setLevel] = useState<DeclaredLevel | null>(null);
  const [choices, setChoices] = useState<GoalChoice[]>([]);
  const [dailyMinutes, setDailyMinutes] = useState<number | null>(null);

  const step = STEPS[index] ?? 'goals';

  const toggle = (choice: GoalChoice) =>
    setChoices((all) => (all.includes(choice) ? all.filter((c) => c !== choice) : [...all, choice]));

  const save = async (answers: OnboardingAnswers) => {
    const saved = await run(() => completeOnboarding.execute(answers).then(() => true));
    if (saved) onDone();
  };

  return {
    step, level, choices, dailyMinutes, error, busy,
    position: index + 1,
    total: STEPS.length,
    setLevel, toggle, setDailyMinutes,
    next: () => setIndex(index + 1),
    back: index > 0 ? () => setIndex(index - 1) : null,
    finish: () => save({ level, choices, dailyMinutes }),
    skip: () => save(SKIPPED_ONBOARDING),
  };
}

export type OnboardingState = ReturnType<typeof useOnboarding>;
