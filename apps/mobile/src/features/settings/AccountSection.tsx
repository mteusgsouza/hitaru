import { LinkRow } from '@/components/LinkRow';
import { Section } from '@/components/Section';
import { useServices } from '@/di/ServicesProvider';
import { syncedAtText } from '@/features/account/syncedAtText';
import { useAccount } from '@/features/account/useAccount';
import { openScreen } from '@/navigation/openScreen';

/** De quem é a conta e se está em dia; sincronizar, sair e apagar ficam na tela dela. */
export function AccountSection() {
  return (
    <Section title="Conta">
      <LinkRow icon="profile" {...useAccountSummary()} onPress={() => openScreen('/account')} />
    </Section>
  );
}

function useAccountSummary() {
  const { clock } = useServices();
  const { status, error } = useAccount();
  // A linha já ocupa o lugar dela enquanto carrega: se surgisse depois, empurraria o resto sob o dedo.
  if (!status) return { title: 'Sua conta', meta: error ?? 'Carregando…' };
  const { account, lastSyncedAt } = status;
  return account
    ? { title: account.email, meta: syncedAtText(lastSyncedAt, clock.now()) }
    : { title: 'Entrar ou criar conta', meta: 'Seu progresso está só neste aparelho' };
}
