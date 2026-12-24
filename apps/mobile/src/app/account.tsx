import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { BackHeader, goBack } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { useServices } from '@/di/ServicesProvider';
import { AccessScreen } from '@/features/access/AccessScreen';
import { AccountPanel } from '@/features/account/AccountPanel';
import { useAccount } from '@/features/account/useAccount';
import { useAsyncData } from '@/shared/useAsyncData';

export default function AccountScreen() {
  const { clock, getAccess } = useServices();
  /** `back`: a conta foi pedida no meio de outra tarefa; ao entrar, volta para ela. */
  const { back } = useLocalSearchParams<{ back?: string }>();
  const { status, reload, ...actions } = useAccount();
  const { data: access } = useAsyncData(useCallback(() => getAccess.execute(), [getAccess]));

  if (status && !status.account) {
    return (
      <AccessScreen initial="signUp" carriesProgress={access?.carriesProgress} onExit={goBack}
        onSignedIn={back ? goBack : reload} />
    );
  }
  return (
    <Screen edges={['top', 'bottom']}>
      <BackHeader />
      {status?.account ? (
        <AccountPanel account={status.account} status={status} now={clock.now()} actions={actions} />
      ) : (
        <ScreenStatus error={actions.error} />
      )}
    </Screen>
  );
}
