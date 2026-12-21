import { SKIPPED_ONBOARDING, type DeclaredLevel, type GoalChoice, type OnboardingAnswers } from '@hitaru/core';
import { useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';

export function useOnboarding(onDone: () => void) {
  const { completeOnboarding } = useServices();
  const { run, error, busy } = useAction();
  const [step, setStep] = useState<1 | 2>(1);
  const [level, setLevel] = useState<DeclaredLevel | null>(null);
  const [choices, setChoices] = useState<GoalChoice[]>([]);
  const [dailyMinutes, setDailyMinutes] = useState<number | null>(null);

  const toggle = (choice: GoalChoice) =>
    setChoices((all) => (all.includes(choice) ? all.filter((c) => c !== choice) : [...all, choice]));

  const save = async (answers: OnboardingAnswers) => {
    const saved = await run(() => completeOnboarding.execute(answers).then(() => true));
    if (saved) onDone();
  };

  return {
    step, level, choices, dailyMinutes, error, busy,
    setLevel, toggle, setDailyMinutes,
    next: () => setStep(2),
    back: () => setStep(1),
    finish: () => save({ level, choices, dailyMinutes }),
    skip: () => save(SKIPPED_ONBOARDING),
  };
}
