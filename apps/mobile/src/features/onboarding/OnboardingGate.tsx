import { Reveal } from '@hitaru/ui';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ScreenStatus } from '@/components/ScreenStatus';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage } from '@/shared/useAsyncData';
import { OnboardingScreen } from './OnboardingScreen';

type State = { status: 'loading' | 'needed' | 'done' } | { status: 'failed'; error: string };

/** Mostra o onboarding uma vez, a quem ainda não respondeu nem pulou. */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const { getLearnerProfile } = useServices();
  const [state, setState] = useState<State>({ status: 'loading' });
  const done = useCallback(() => setState({ status: 'done' }), []);

  useEffect(() => {
    let active = true;
    getLearnerProfile.execute().then(
      (profile) => active && setState({ status: profile ? 'done' : 'needed' }),
      (error: unknown) => active && setState({ status: 'failed', error: errorMessage(error) }),
    );
    return () => {
      active = false;
    };
  }, [getLearnerProfile]);

  if (state.status === 'done') return <>{children}</>;
  if (state.status === 'needed') {
    return (
      <Reveal style={{ flex: 1 }}>
        <OnboardingScreen onDone={done} />
      </Reveal>
    );
  }
  return <ScreenStatus error={state.status === 'failed' ? state.error : null} />;
}
