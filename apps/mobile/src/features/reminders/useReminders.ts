import type { ReminderSettings } from '@hitaru/core';
import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

/** Os avisos deste aparelho e se o sistema os permite. */
export function useReminders() {
  const { getReminderStatus, setReminderSettings } = useServices();
  const load = useCallback(() => getReminderStatus.execute(), [getReminderStatus]);
  const { data: status, reload } = useAsyncData(load);
  const { run, error } = useAction({ overlap: true });

  // A pessoa pode voltar dos ajustes do sistema com a permissão trocada.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', () => void reload());
    return () => subscription.remove();
  }, [reload]);

  const change = (patch: Partial<ReminderSettings>) =>
    run(async () => {
      await setReminderSettings.execute(patch);
      await reload();
    });

  return { status, change, reload, error };
}
