import type { Account, AccountStatus } from '@hitaru/core';
import { Button, Surface, Text, makeStyles } from '@hitaru/ui';
import { plural } from '@/shared/format';
import { DeleteAccount } from './DeleteAccount';
import { syncedAtText } from './syncedAtText';

interface AccountPanelProps {
  account: Account;
  status: AccountStatus;
  now: Date;
  busy: boolean;
  onSync: () => void;
  onLeave: () => void;
  onDelete: (confirmation: string) => Promise<void>;
}

export function AccountPanel({ account, status, now, busy, onSync, onLeave, onDelete }: AccountPanelProps) {
  const styles = useStyles();
  return (
    <>
      <Surface style={styles.box}>
        <Text weight="semibold">{account.email}</Text>
        <Text variant="caption" color="textMuted">
          {syncedAtText(status.lastSyncedAt, now)}
        </Text>
        {status.pending > 0 ? (
          <Text variant="caption" color="textMuted">
            {plural(status.pending, 'mudança por enviar', 'mudanças por enviar')}
          </Text>
        ) : null}
      </Surface>
      <Button title="Sincronizar agora" variant="secondary" loading={busy} onPress={onSync} />
      <Button title="Sair da conta" variant="ghost" disabled={busy} onPress={onLeave} />
      <Text variant="caption" color="textMuted">
        Ao sair, seu progresso continua neste aparelho.
      </Text>
      <DeleteAccount passwordless={account.passwordless ?? false} busy={busy} onDelete={onDelete} />
    </>
  );
}

const useStyles = makeStyles((t) => ({ box: { gap: t.spacing(1) } }));
