import type { AccountStatus } from '@hitaru/core';
import { useCallback } from 'react';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

/** Situação da conta, sincronizar agora e sair. */
export function useAccount() {
  const { getAccountStatus, syncProgress, signOut, deleteAccount } = useServices();
  const load = useCallback(() => getAccountStatus.execute(), [getAccountStatus]);
  const { data: status, error, reload } = useAsyncData<AccountStatus>(load);
  const action = useAction();

  const act = async (work: () => Promise<unknown>) => {
    await action.run(work);
    await reload();
  };

  return {
    status,
    error: action.error ?? error,
    busy: action.busy,
    reload,
    syncNow: () => act(() => syncProgress.execute()),
    leave: () => act(() => signOut.execute()),
    remove: (confirmation: string) => act(() => deleteAccount.execute(confirmation, LOCAL_USER_ID)),
  };
}
