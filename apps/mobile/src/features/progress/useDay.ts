import { useCallback } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';

/** Tudo o que foi feito num dia. `date` precisa ser estável. */
export function useDay(date: Date) {
  const { getDayActivity } = useServices();
  const load = useCallback(() => getDayActivity.execute(date), [getDayActivity, date]);
  return useAsyncData(load);
}
