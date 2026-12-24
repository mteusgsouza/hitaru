import type { Account, AccountStatus } from '@hitaru/core';
import { FieldNote, Icon, IconButton, Surface, Text, TextLink, dimOnPress, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { plural } from '@/shared/format';
import { DeleteAccount } from './DeleteAccount';
import { syncedAtText } from './syncedAtText';
import type { useAccount } from './useAccount';

interface AccountPanelProps {
  account: Account;
  status: AccountStatus;
  now: Date;
  actions: Omit<ReturnType<typeof useAccount>, 'status' | 'reload'>;
}

/** De quem é a conta, se está em dia e como sair. Apagar fica à parte, longe do toque por engano. */
export function AccountPanel({ account, status, now, actions }: AccountPanelProps) {
  const styles = useStyles();
  const [deleting, setDeleting] = useState(false);
  const { busy, doing, error, clearError } = actions;
  const showDelete = (show: boolean) => {
    clearError();
    setDeleting(show);
  };
  if (deleting) {
    return (
      <DeleteAccount passwordless={account.passwordless ?? false} busy={busy} error={error} onDelete={actions.remove}
        onCancel={() => showDelete(false)} />
    );
  }

  const pending = status.pending > 0 ? ` · ${plural(status.pending, 'mudança por enviar', 'mudanças por enviar')}` : '';
  return (
    <>
      <Text variant="title" accessibilityRole="header">
        Conta
      </Text>
      <Surface padding={0}>
        <View style={styles.row}>
          <View style={styles.avatar}>
            <Text variant="heading" color="onPrimary">
              {account.email.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.texts}>
            <Text weight="semibold" numberOfLines={1}>
              {account.email}
            </Text>
            <Text variant="caption" color="textMuted">
              {doing === 'sync' ? 'Sincronizando…' : syncedAtText(status.lastSyncedAt, now) + pending}
            </Text>
            <FieldNote error={error} />
          </View>
          <IconButton icon="sync" label="Sincronizar agora" disabled={busy} onPress={actions.syncNow} />
        </View>
        <Pressable accessibilityRole="button" disabled={busy} onPress={actions.leave} style={dimOnPress([styles.row, styles.leave])}>
          <View style={styles.icon}>
            <Icon name="leave" size={20} color="textMuted" />
          </View>
          <View style={styles.texts}>
            <Text weight="semibold">Sair da conta</Text>
            <Text variant="caption" color="textMuted">
              {doing === 'leave' ? 'Salvando seu progresso…' : 'Seu progresso fica salvo na sua conta.'}
            </Text>
          </View>
        </Pressable>
      </Surface>
      <TextLink title="Apagar conta" color="accent" disabled={busy} onPress={() => showDelete(true)} />
    </>
  );
}

const AVATAR = 44;

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3), padding: t.spacing(4) },
  leave: { borderTopWidth: 1, borderTopColor: t.colors.border },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: t.radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primary,
  },
  icon: { width: AVATAR, alignItems: 'center' },
  texts: { flex: 1, gap: t.spacing(0.5) },
}));
