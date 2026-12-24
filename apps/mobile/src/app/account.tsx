import { Text } from '@hitaru/ui';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { useServices } from '@/di/ServicesProvider';
import { AccountForm, AccountFormActions } from '@/features/account/AccountForm';
import { AccountPanel } from '@/features/account/AccountPanel';
import { useAccount } from '@/features/account/useAccount';
import { useAccountForm } from '@/features/account/useAccountForm';

export default function AccountScreen() {
  const { clock } = useServices();
  const { status, error, busy, reload, syncNow, leave, remove } = useAccount();
  const form = useAccountForm(reload);
  const signedOut = status !== null && status.account === null;

  return (
    <Screen edges={['top', 'bottom']} footer={signedOut ? <AccountFormActions form={form} /> : null}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        Conta
      </Text>
      {signedOut ? (
        <>
          <Text color="textMuted">
            Guarde seu progresso e continue em qualquer aparelho. O que você já fez aqui vai junto.
          </Text>
          <AccountForm form={form} />
        </>
      ) : null}
      {status?.account ? (
        <>
          {error ? <Text color="accent">{error}</Text> : null}
          <AccountPanel account={status.account} status={status} now={clock.now()} busy={busy} onSync={syncNow}
            onLeave={leave} onDelete={remove} />
        </>
      ) : null}
      {status ? null : <ScreenStatus error={error} />}
    </Screen>
  );
}
