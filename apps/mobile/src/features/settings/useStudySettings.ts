import type { StudySettings } from '@hitaru/core';
import { useCallback } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

export function useStudySettings() {
  const { getStudySettings, setStudySettings } = useServices();
  const load = useCallback(() => getStudySettings.execute(), [getStudySettings]);
  const { data: settings, error, reload } = useAsyncData(load);
  const action = useAction({ overlap: true });

  const configure = (patch: Partial<StudySettings>) =>
    action.run(async () => {
      await setStudySettings.execute(patch);
      await reload();
    });

  return { settings, error: action.error ?? error, configure };
}
