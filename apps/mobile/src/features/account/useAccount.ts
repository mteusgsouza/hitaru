import type { AccountStatus } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useRecheckAccess } from '@/features/access/recheckAccess';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

/** Situação da conta, sincronizar agora e sair. */
export function useAccount() {
  const { getAccountStatus, syncProgress, signOut, deleteAccount } = useServices();
  const load = useCallback(() => getAccountStatus.execute(), [getAccountStatus]);
  const { data: status, error, reload } = useAsyncData<AccountStatus>(load);
  const action = useAction();
  /** O que está em andamento, para a tela dizer. */
  const [doing, setDoing] = useState<'sync' | 'leave' | 'remove' | null>(null);
  const recheckAccess = useRecheckAccess();

  const act = (name: NonNullable<typeof doing>, work: () => Promise<unknown>) =>
    action.run(async () => {
      setDoing(name);
      try {
        await work();
      } finally {
        await reload();
        setDoing(null);
      }
    });

  return {
    status,
    error: action.error ?? error,
    busy: action.busy,
    doing,
    clearError: action.clearError,
    reload,
    syncNow: () => act('sync', () => syncProgress.execute()),
    leave: () => act('leave', () => signOut.execute().then(recheckAccess)),
    remove: (confirmation: string) => act('remove', () => deleteAccount.execute(confirmation, LOCAL_USER_ID).then(recheckAccess)),
  };
}
