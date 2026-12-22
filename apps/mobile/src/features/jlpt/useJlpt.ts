import type { JlptLevel } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';

/** Painel do nível escolhido; sem escolha, o do objetivo do usuário. */
export function useJlpt() {
  const { getJlptDashboard } = useServices();
  const [picked, setPicked] = useState<JlptLevel | undefined>(undefined);
  const load = useCallback(() => getJlptDashboard.execute(picked), [getJlptDashboard, picked]);
  const { data, error } = useAsyncData(load);
  return { data, error, pickLevel: setPicked };
}
